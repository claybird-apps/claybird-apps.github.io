// The feedback form. It sends to our own Google Apps Script (feedback-script/Code.gs) and nowhere else.
(function () {
  var form = document.getElementById('feedback');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var ADDRESS = 'claybird.apps@gmail.com';
  var ENDPOINT = form.getAttribute('data-endpoint') || '';
  var WAIT_MS = 25000;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ASKS = {
    bug: 'What did you do, and what happened instead?',
    sorting: 'Where did it go, and where should it be?',
    idea: 'What would you like SMS Space to do?',
    other: 'Tell us what is on your mind.'
  };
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

  readLink();
  if (!ENDPOINT) $('send-label').textContent = 'Write the email';
  form.hidden = false;
  choose(false);
  describe();
  count();
  window.addEventListener('resize', function () { place(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(false); });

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
    if (Object.prototype.hasOwnProperty.call(NAMES, type || '')) form.querySelector('input[value="' + type + '"]').checked = true;
    var app = given.get('app');
    if (app) {
      $('details').value = app.slice(0, 800);
      $('details').rows = Math.min(8, Math.max(3, $('details').value.split('\n').length));
    }
    if (given.get('paste') === '1') {
      $('message-paste').hidden = false;
      var canRead = !!(navigator.clipboard && navigator.clipboard.readText && window.isSecureContext);
      $('paste').hidden = !canRead;
      $('paste-hint').hidden = canRead;
    }
    // The address stays clean when it is shared or bookmarked.
    if (type || app) try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
  }

  function newId() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  function values() {
    return {
      type: form.querySelector('input[name="type"]:checked').value,
      message: $('message').value.trim(),
      details: $('details').value.trim(),
      email: $('email').value.trim()
    };
  }

  function mail(v) {
    var body = ['Type: ' + NAMES[v.type], v.message, v.details].filter(Boolean).join('\n\n');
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
    var messageOk = mark('message', v.message.length < 5 ? 'Please write a few words about it.' : '');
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
    $('failed-text').textContent = PROBLEMS[reason] || PROBLEMS.failed;
    $('by-mail').href = mail(v);
    $('failed').hidden = false;
    // In the next frame, so that it opens and is not just there.
    requestAnimationFrame(function () { requestAnimationFrame(function () { $('failed-reveal').classList.add('is-open'); }); });
    $('failed').focus({ preventScroll: true });
    $('failed-reveal').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' });
  }

  function succeed(v) {
    $('done-text').textContent = v.email ? 'We read every one, and will write to ' + v.email + ' if we have a question or an answer.' : 'We read every one. You can close this page.';
    $('done-type').textContent = NAMES[v.type];
    $('done-time').textContent = new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    var show = function () {
      form.hidden = true;
      busy(false);
      $('done').hidden = false;
      $('done').focus({ preventScroll: true });
      // The form was longer: the card must not end up above the window.
      var top = $('done').getBoundingClientRect().top;
      if (top < 80 || top > window.innerHeight * 0.5) window.scrollTo({ top: Math.max(0, window.scrollY + top - 96), behavior: 'auto' });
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
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, WAIT_MS);
    // Plain text, as the script can't answer the question browsers ask before sending JSON to another site.
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ id: id, type: v.type, message: v.message, details: v.details, email: v.email, extra: $('extra').value, seconds: Math.round((Date.now() - openedAt) / 1000) }),
      credentials: 'omit',
      signal: stop ? stop.signal : undefined
    }).then(function (answer) {
      if (!answer.ok) throw new Error('status');
      return answer.json();
    }).then(function (answer) { clearTimeout(timer); return answer; }, function (error) { clearTimeout(timer); throw error; });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) return;
    $('failed-reveal').classList.remove('is-open');
    $('failed').hidden = true;
    var v = values();
    if (!checks(v)) return;
    if (!ENDPOINT) { window.location.href = mail(v); return; }
    if (navigator.onLine === false) { fail('offline', v); return; }
    busy(true);
    post(v).then(function (answer) {
      // Only the script's own yes counts as sent. The button says "Sending" until the form has gone.
      if (answer && answer.ok === true) { succeed(v); return; }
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
  $('message').addEventListener('input', count);
  $('details').addEventListener('input', describe);

  $('paste').addEventListener('click', function () {
    navigator.clipboard.readText().then(function (text) {
      if (!text.trim()) throw new Error('empty');
      var field = $('message');
      field.value = (field.value ? field.value + '\n' : '') + text.trim();
      field.value = field.value.slice(0, 3000);
      count();
      mark('message', '');
      $('message-paste').hidden = true;
      field.focus();
    }).catch(function () {
      // Not allowed, or nothing there: by hand then.
      $('paste').hidden = true;
      $('paste-hint').hidden = false;
      $('message').focus();
    });
  });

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
    $('message-paste').hidden = true;
    $('done').hidden = true;
    form.hidden = false;
    count();
    place(false);
    $('message').focus();
  });
})();
