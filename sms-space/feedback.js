// The feedback form. It sends to our own Google Apps Script (feedback-script/Code.gs) and nowhere else.
(function () {
  var form = document.getElementById('feedback');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var ADDRESS = 'claybird.apps@gmail.com';
  var ENDPOINT = form.getAttribute('data-endpoint') || '';
  var WAIT_MS = 25000;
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
    $('message-paste').hidden = given.get('paste') !== '1';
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
    var field = $(name), error = $(name + '-error');
    error.textContent = text;
    error.hidden = !text;
    if (text) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
    return !text;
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
    $('send-label').textContent = on ? 'Sending…' : 'Send feedback';
  }

  function fail(reason, v) {
    $('failed-text').textContent = PROBLEMS[reason] || PROBLEMS.failed;
    $('by-mail').href = mail(v);
    $('failed').hidden = false;
    $('failed').focus();
  }

  function succeed(v) {
    $('done-text').textContent = v.email ? 'We read every one, and will write to ' + v.email + ' if we have a question or an answer.' : 'We read every one. You can close this page.';
    form.hidden = true;
    $('done').hidden = false;
    $('done').focus();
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
    $('failed').hidden = true;
    var v = values();
    if (!checks(v)) return;
    if (!ENDPOINT) { window.location.href = mail(v); return; }
    if (navigator.onLine === false) { fail('offline', v); return; }
    busy(true);
    post(v).then(function (answer) {
      busy(false);
      // Only the script's own yes counts as sent.
      if (answer && answer.ok === true) succeed(v); else fail(answer && answer.error, v);
    }, function () {
      busy(false);
      fail('failed', v);
    });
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
    $('message').focus();
  });
})();
