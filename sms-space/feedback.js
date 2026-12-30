// The feedback form. It sends to our own Google Apps Script (feedback-script/Code.gs) and nowhere else.
(function () {
  var form = document.getElementById('feedback');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var ADDRESS = 'claybird.apps@gmail.com';
  var ENDPOINT = form.getAttribute('data-endpoint') || '';
  // Pictures take a while on a slow connection.
  var WAIT_MS = 30000;
  var WAIT_PER_PICTURE_MS = 30000;
  var MAX_PICTURES = 3;
  var MAX_FILE = 25 * 1024 * 1024;
  var MAX_SIDE = 1600;
  var MAX_SENT = 900 * 1024;
  var pictures = [];
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ASKS = {
    bug: 'What did you do, and what happened instead?',
    sorting: 'Which kind of message was it, and where did it go?',
    idea: 'What would you like SMS Space to do?',
    other: 'Tell us what is on your mind.'
  };
  var OFTEN = { once: 'Once', sometimes: 'Sometimes', always: 'Every time' };
  var PLACES = { personal: 'Personal', finance: 'Finance', otp: 'OTP', services: 'Services', offers: 'Offers', spam: 'Spam' };
  var LABELS = { bug: 'What happened?', sorting: 'What happened?', idea: 'What is your idea?', other: 'What would you like to say?' };
  var NAMES = { bug: 'Bug', sorting: 'Wrong sorting', idea: 'Idea', other: 'Other' };
  var PROBLEMS = {
    offline: 'You seem to be offline. Your words are still here: try again when you are back online.',
    busy: 'We are getting a lot of messages right now. Please try again in an hour, or send it by email.',
    blocked: 'Our spam filter stopped this one. If you are a person, sorry. Please send it by email.',
    invalid: 'Something in the form could not be read. Please check it, or send it by email.',
    failed: 'We could not reach our form. Your words are still here: try again, or send it by email.'
  };
  var openedAt = Date.now();
  // The same for every try with this text, so trying again never counts twice.
  var id = newId();
  var sending = false;
  var fromApp = false;

  readLink();
  if (!ENDPOINT) $('send-label').textContent = 'Write the email';
  form.hidden = false;
  choose(false);
  describe();
  count();
  askBrowser();
  $('love').textContent = love();
  if (fromApp) {
    // Straight to the one thing left to do, and once more after the fonts, which move things.
    jump();
    var again = function () { if (document.activeElement === $('message') && !$('message').value) jump(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    if (document.readyState !== 'complete') window.addEventListener('load', again);
  }
  window.addEventListener('resize', function () { place(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(false); });

  function jump() {
    // Where it stands once it has come to rest: the entrance still has it a little lower.
    var top = 0;
    for (var part = $('message-field'); part; part = part.offsetParent) top += part.offsetTop;
    window.scrollTo({ top: top - 84, behavior: 'instant' });
    $('message').focus({ preventScroll: true });
  }

  // The finger heart where this device can draw it in colour, else a red heart.
  function love() {
    try {
      var pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      pen.font = '32px sans-serif';
      pen.fillStyle = '#000';
      pen.fillText('\uD83E\uDEF0', 0, 32);
      var dots = pen.getImageData(0, 0, 48, 44).data;
      for (var i = 0; i < dots.length; i += 4) if (dots[i + 3] > 200 && dots[i] - dots[i + 2] > 40) return '\uD83E\uDEF0';
    } catch (e) {}
    return '\u2764\uFE0F';
  }

  // The ground of the chosen tile: on the first time it is simply there, then it glides.
  function place(glide) {
    var tile = form.querySelector('input[name="type"]:checked').parentNode, ground = $('tile-glide');
    ground.classList.toggle('is-moving', glide && !still.matches);
    ground.style.width = tile.offsetWidth + 'px';
    ground.style.height = tile.offsetHeight + 'px';
    ground.style.transform = 'translate(' + tile.offsetLeft + 'px,' + tile.offsetTop + 'px)';
    ground.classList.add('is-placed');
  }

  function choose(glide) {
    var type = form.querySelector('input[name="type"]:checked').value;
    $('message').placeholder = ASKS[type];
    $('message-label').textContent = LABELS[type];
    $('often-field').hidden = type !== 'bug';
    $('to-field').hidden = type !== 'sorting';
    // The app's copy of a message belongs to "Wrong sorting" alone. It is kept, not sent, while another kind is chosen.
    $('sample-field').hidden = type !== 'sorting' || !$('sample').value;
    place(glide);
  }

  // The folded line of the app details: the first things they say.
  function describe() {
    var text = $('details').value;
    var app = /^App: SMS Space ([^ (]+)/m.exec(text), android = /^Android: ([^ (]+)/m.exec(text), phone = /^Phone: (.+)$/m.exec(text);
    var facts = [app && 'v' + app[1], android && 'Android ' + android[1], phone && phone[1]].filter(Boolean);
    $('facts-line').textContent = facts.join(' · ') || text.trim().split('\n')[0] || 'Optional. App version, Android version and phone.';
  }

  function count() {
    var length = $('message').value.length;
    $('message-count').hidden = length < 2400;
    $('message-count').textContent = length + ' / 3000';
  }

  // What the app put behind the "#". A browser never sends that part to a server; here it only fills in fields.
  function readLink() {
    var hash = window.location.hash.slice(1);
    if (!hash) return;
    var given;
    try { given = new URLSearchParams(hash); } catch (e) { return; }
    var type = given.get('type');
    if (known(NAMES, type)) form.querySelector('input[name="type"][value="' + type + '"]').checked = true;
    var to = given.get('to');
    if (known(PLACES, to)) form.querySelector('input[name="to"][value="' + to + '"]').checked = true;
    var app = given.get('app');
    if (app) {
      $('details').value = app.slice(0, 800);
      $('details').rows = Math.min(8, Math.max(3, $('details').value.split('\n').length));
    }
    var sample = given.get('message');
    if (sample && type === 'sorting') {
      $('sample').value = sample.slice(0, 800);
      $('sample').rows = Math.min(8, Math.max(3, $('sample').value.split('\n').length + 1));
      leaveOut((/^Sorted as: (.+)$/m.exec(sample) || [])[1]);
    }
    if (app || sample) {
      $('from-app-text').textContent = (sample ? 'Type, message and app details are' : 'Type and app details are') + ' filled in. Just add your words.';
      $('from-app').hidden = false;
      fromApp = true;
    }
    // Out of the address at once: it may be shared, bookmarked or looked up again.
    try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
  }

  function known(list, key) { return Object.prototype.hasOwnProperty.call(list, key || ''); }

  // A message is never offered the place it is in already. Without a name, or with one we don't know, all of them are there.
  function leaveOut(place) {
    form.querySelectorAll('input[name="to"]').forEach(function (one) {
      var isThere = !!place && PLACES[one.value] === place.trim();
      one.parentNode.hidden = isThere;
      if (isThere) one.checked = false;
    });
  }

  function picked(name) {
    var one = form.querySelector('input[name="' + name + '"]:checked');
    return one ? one.value : '';
  }

  // Not from the app, but on an Android phone: the browser knows the version and the model. It is only written into the field, to
  // be seen and changed, and saves looking them up.
  function askBrowser() {
    var about = navigator.userAgentData;
    if ($('details').value || !about || about.platform !== 'Android' || !about.getHighEntropyValues) return;
    about.getHighEntropyValues(['platformVersion', 'model']).then(function (it) {
      if ($('details').value) return;
      $('details').value = [it.platformVersion && 'Android: ' + it.platformVersion.split('.')[0], it.model && 'Phone: ' + it.model].filter(Boolean).join('\n').slice(0, 800);
      describe();
    }, function () {});
  }

  function newId() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  function values() {
    var type = picked('type');
    return {
      type: type,
      often: type === 'bug' ? picked('often') : '',
      to: type === 'sorting' ? picked('to') : '',
      message: $('message').value.trim(),
      sample: $('sample-field').hidden ? '' : $('sample').value.trim(),
      details: $('details').value.trim(),
      email: $('email').value.trim()
    };
  }

  function mail(v) {
    var body = ['Type: ' + NAMES[v.type] + (v.often ? '\nHow often: ' + OFTEN[v.often] : '') + (v.to ? '\nShould go to: ' + PLACES[v.to] : ''), v.message, v.sample && 'Message:\n' + v.sample, v.details].filter(Boolean).join('\n\n');
    return 'mailto:' + ADDRESS + '?subject=' + encodeURIComponent('SMS Space feedback') + '&body=' + encodeURIComponent(body.slice(0, 6000));
  }

  function mark(name, text) {
    var field = $(name);
    // The old words stay while their row closes.
    if (text) $(name + '-error').textContent = text;
    $(name + '-reveal').classList.toggle('is-open', !!text);
    if (text) shake(field);
    if (text) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
    return !text;
  }

  // Two small steps aside, the second smaller.
  function shake(field) {
    if (still.matches || !field.animate) return;
    field.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  }

  function checks(v) {
    var messageOk = mark('message', v.message.length < 5 && (v.message || !v.sample) ? 'Please write a few words about it.' : '');
    var emailOk = mark('email', !v.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email) ? '' : 'This does not look like an email address. Leave it empty if you do not need an answer.');
    if (!messageOk) $('message').focus(); else if (!emailOk) $('email').focus();
    return messageOk && emailOk;
  }

  function busy(on) {
    sending = on;
    // Not "disabled": that would take the focus away from someone using a keyboard or a screen reader.
    $('send').setAttribute('aria-disabled', on ? 'true' : 'false');
    $('send-label').textContent = on ? 'Sending' : 'Send feedback';
    $('live').textContent = on ? 'Sending' : '';
  }

  function fail(reason, v) {
    $('failed-text').textContent = (PROBLEMS[reason] || PROBLEMS.failed) + (pictures.length ? ' Screenshots do not go along by themselves: please attach them to the email.' : '');
    $('by-mail').href = mail(v);
    $('failed').hidden = false;
    // In the next frame, so that it opens and is not just there.
    requestAnimationFrame(function () { requestAnimationFrame(function () { $('failed-reveal').classList.add('is-open'); }); });
    $('failed').focus({ preventScroll: true });
    $('failed-reveal').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' });
  }

  function succeed(v, kept) {
    var lost = pictures.length > kept;
    $('done-text').textContent = v.email ? 'We read every one, and will write to ' + v.email + ' if we have a question or an answer.' : 'We read every one. You can close this page.';
    if (lost) $('done-text').textContent = 'Your words arrived, but not every screenshot did. If they matter, please email them to ' + ADDRESS + '.';
    $('done-type').textContent = NAMES[v.type];
    $('done-time').textContent = new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    var show = function () {
      form.hidden = true;
      $('page').classList.add('is-sent');
      busy(false);
      $('done').hidden = false;
      $('done').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      sparkle();
    };
    if (still.matches || !form.animate) { show(); return; }
    // The plane leaves with the words, then the form makes way.
    form.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-18px) scale(0.98)' }], { duration: 260, easing: 'cubic-bezier(0.5, 0, 0.8, 0.3)', fill: 'forwards' }).finished.then(function (gone) { show(); gone.cancel(); }, show);
  }

  // Twelve short strokes out of the tick, once.
  function sparkle() {
    var box = $('sparks');
    box.textContent = '';
    if (still.matches || !box.animate) return;
    for (var i = 0; i < 12; i++) {
      var stroke = document.createElement('i');
      box.appendChild(stroke);
      var turn = 'rotate(' + i * 30 + 'deg) translateY(';
      stroke.animate([
        { opacity: 0, transform: turn + '-40px) scaleY(0.4)' },
        { opacity: 1, transform: turn + (i % 2 ? '-58px' : '-66px') + ') scaleY(1)', offset: 0.35 },
        { opacity: 0, transform: turn + (i % 2 ? '-76px' : '-92px') + ') scaleY(0.2)' }
      ], { duration: 820, delay: 860, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
    }
  }

  function post(v) {
    var wait = WAIT_MS + pictures.length * WAIT_PER_PICTURE_MS;
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, wait);
    // Plain text, as the script can't answer the question browsers ask before sending JSON to another site.
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ id: id, type: v.type, often: v.often, to: v.to, message: v.message, sample: v.sample, pictures: pictures.map(function (p) { return p.data; }), details: v.details, email: v.email, extra: $('extra').value, seconds: Math.round((Date.now() - openedAt) / 1000) }),
      credentials: 'omit',
      signal: stop ? stop.signal : undefined
    }).then(function (answer) {
      if (!answer.ok) throw new Error('status');
      return answer.json();
    }).then(function (answer) { clearTimeout(timer); return answer; }, function (error) { clearTimeout(timer); throw error; });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending || $('drop').getAttribute('aria-busy') === 'true') return;
    $('failed-reveal').classList.remove('is-open');
    $('failed').hidden = true;
    var v = values();
    if (!checks(v)) return;
    if (!ENDPOINT) { window.location.href = mail(v); return; }
    if (navigator.onLine === false) { fail('offline', v); return; }
    busy(true);
    post(v).then(function (answer) {
      // Only the script's own yes counts as sent. The button says "Sending" until the form has gone.
      if (answer && answer.ok === true) { succeed(v, answer.pictures || 0); return; }
      busy(false);
      fail(answer && answer.error, v);
    }, function () {
      busy(false);
      fail('failed', v);
    });
  });

  form.addEventListener('change', function (event) {
    if (event.target.name !== 'type') return;
    form.classList.add('is-used');
    choose(true);
  });
  // A second tap on a small choice takes it back; a radio button alone can't be emptied.
  form.querySelectorAll('.pill input').forEach(function (one) {
    var was = false;
    one.parentNode.addEventListener('pointerdown', function () { was = one.checked; });
    // A browser does nothing on Space where the choice is made already.
    one.addEventListener('keydown', function (event) {
      if (event.key !== ' ' || !one.checked) return;
      event.preventDefault();
      one.checked = false;
    });
    one.addEventListener('click', function () { if (was) { one.checked = false; was = false; } });
  });
  $('message').addEventListener('input', count);
  $('details').addEventListener('input', describe);

  $('sample-remove').addEventListener('click', function () {
    $('sample').value = '';
    $('sample-field').hidden = true;
    leaveOut('');
    $('message').focus();
  });

  // Every picture is drawn afresh and written as a new JPEG, smaller. Where and when it was taken, the phone's model and
  // whatever else a file carries stay behind.
  function redraw(file) {
    return window.createImageBitmap(file).then(function (picture) {
      var side = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
      var canvas = document.createElement('canvas');
      var attempt = function (scale, quality) {
        canvas.width = Math.max(1, Math.round(picture.width * scale));
        canvas.height = Math.max(1, Math.round(picture.height * scale));
        var pen = canvas.getContext('2d');
        // A JPEG has no see-through parts: without this they turn black.
        pen.fillStyle = '#fff';
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
        return new Promise(function (done) { canvas.toBlob(done, 'image/jpeg', quality); }).then(function (blob) {
          if (!blob) throw new Error('unreadable');
          if (blob.size <= MAX_SENT || scale < side * 0.3) return blob;
          return attempt(scale * 0.8, Math.max(0.6, quality - 0.08));
        });
      };
      return attempt(side, 0.85).then(function (blob) { picture.close(); return blob; });
    }).then(function (blob) {
      return new Promise(function (done, failed) {
        var reader = new FileReader();
        reader.onload = function () { done({ data: String(reader.result).split(',')[1], url: URL.createObjectURL(blob) }); };
        reader.onerror = failed;
        reader.readAsDataURL(blob);
      });
    });
  }

  function pictureProblem(text) {
    if (text) $('pictures-error').textContent = text;
    $('pictures-reveal').classList.toggle('is-open', !!text);
  }

  function showPictures(added) {
    var list = $('shots');
    // Only what is new moves.
    while (list.children.length > pictures.length) list.removeChild(list.lastChild);
    pictures.slice(list.children.length).forEach(function (picture) {
      var item = document.createElement('li'), image = document.createElement('img'), remove = document.createElement('button');
      image.src = picture.url;
      remove.type = 'button';
      remove.className = 'shot-remove';
      remove.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></span>';
      remove.addEventListener('click', function () {
        pictures.splice(pictures.indexOf(picture), 1);
        URL.revokeObjectURL(picture.url);
        list.removeChild(item);
        pictureProblem('');
        name();
        (pictures.length < MAX_PICTURES ? $('pictures') : list.querySelector('button')).focus();
      });
      item.appendChild(image);
      item.appendChild(remove);
      list.appendChild(item);
    });
    name();
    if (added) list.lastChild.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  }

  function name() {
    Array.prototype.forEach.call($('shots').children, function (item, index) {
      item.querySelector('img').alt = 'Screenshot ' + (index + 1);
      item.querySelector('button').setAttribute('aria-label', 'Remove screenshot ' + (index + 1));
    });
    $('drop').hidden = pictures.length >= MAX_PICTURES;
  }

  $('pictures').addEventListener('change', function () {
    var files = Array.prototype.slice.call(this.files), problem = '';
    // Empty again, so the same file can be picked after it was removed.
    this.value = '';
    if (!files.length) return;
    var fit = files.filter(function (file) { return /^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= MAX_FILE; });
    if (fit.length < files.length) problem = 'Only JPG, PNG or WebP pictures up to 25 MB can be added.';
    var room = MAX_PICTURES - pictures.length;
    if (fit.length > room) { problem = 'Three screenshots are the most. The others were left out.'; fit = fit.slice(0, room); }
    $('drop').setAttribute('aria-busy', 'true');
    // One after the other: a cheap phone has no memory for three at once.
    fit.reduce(function (before, file) {
      return before.then(function () { return redraw(file); }).then(function (picture) { pictures.push(picture); showPictures(true); }, function () { problem = 'One of these pictures could not be read.'; });
    }, Promise.resolve()).then(function () {
      $('drop').setAttribute('aria-busy', 'false');
      pictureProblem(problem);
    });
  });
  ['dragenter', 'dragover'].forEach(function (type) { $('drop').addEventListener(type, function () { this.classList.add('is-over'); }); });
  ['dragleave', 'drop'].forEach(function (type) { $('drop').addEventListener(type, function () { this.classList.remove('is-over'); }); });

  // A soft light under the pointer on the thank-you card.
  $('done').addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch' || still.matches) return;
    var card = this.querySelector('.thanks-in'), box = card.getBoundingClientRect();
    card.style.setProperty('--x', event.clientX - box.left + 'px');
    card.style.setProperty('--y', event.clientY - box.top + 'px');
  });

  ['message', 'email'].forEach(function (name) {
    $(name).addEventListener('input', function () { if (this.hasAttribute('aria-invalid')) mark(name, ''); });
  });

  $('again').addEventListener('click', function () {
    $('message').value = '';
    id = newId();
    openedAt = Date.now();
    $('from-app').hidden = true;
    $('sample').value = '';
    $('sample-field').hidden = true;
    leaveOut('');
    pictures.forEach(function (picture) { URL.revokeObjectURL(picture.url); });
    pictures = [];
    showPictures(false);
    pictureProblem('');
    $('done').hidden = true;
    form.hidden = false;
    form.querySelectorAll('.pill input').forEach(function (one) { one.checked = false; });
    $('page').classList.remove('is-sent');
    count();
    place(false);
    jump();
  });
})();
