/**
 * Receives the feedback form of https://claybird-apps.github.io/sms-space/feedback.html.
 * Saves each entry in a private Google Sheet, its screenshots in a private Drive folder, and sends a short email that something came.
 * How to put it in place: README.md in this folder. There is no secret in this file.
 */

var NOTIFY = 'claybird.apps@gmail.com';
var TYPES = { bug: 'Bug', sorting: 'Wrong sorting', idea: 'Idea', other: 'Other' };
var OFTEN = { once: 'Once', sometimes: 'Sometimes', always: 'Every time' };
var PLACES = { personal: 'Personal', finance: 'Finance', otp: 'OTP', services: 'Services', offers: 'Offers', spam: 'Spam' };
var COLUMNS = ['Received', 'Type', 'Message', 'How often', 'Should go to', 'SMS example', 'App details', 'Email', 'Screenshots', 'Status', 'Id'];
var PICTURES_COLUMN = 9;
var KEEP_DAYS = 365;
var MAX_PER_HOUR = 40;
var MAX_PER_DAY = 200;
var MIN_SECONDS = 3;
var MAX_LINKS = 3;
var MAX_PICTURES = 3;
var MAX_PICTURE_BYTES = 1.5 * 1024 * 1024;
var MAX_PICTURES_PER_DAY = 120;
// Three pictures as text, which is a third longer, and the words.
var MAX_BODY = 3 * 2 * 1024 * 1024 + 20000;

/** Run once by hand: makes the sheet, the folder and the daily clean-up. Running it again changes nothing. */
function setup() {
  var store = PropertiesService.getScriptProperties();
  if (!store.getProperty('SHEET_ID')) {
    var book = SpreadsheetApp.create('SMS Space feedback');
    book.getSheets()[0].setName('Feedback');
    store.setProperty('SHEET_ID', book.getId());
  }
  var sheet = openSheet();
  // Also after an update of this file, as long as nothing has come in.
  if (sheet.getLastRow() <= 1) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(3, 480).setColumnWidth(6, 300).setColumnWidth(7, 260).setColumnWidth(PICTURES_COLUMN, 260);
    sheet.getRange('A:K').setVerticalAlignment('top').setWrap(true);
  }
  // A new folder is seen by nobody but the account that made it.
  if (!store.getProperty('FOLDER_ID')) store.setProperty('FOLDER_ID', DriveApp.createFolder('SMS Space feedback screenshots').getId());
  var hasCleanUp = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'deleteOld'; });
  if (!hasCleanUp) ScriptApp.newTrigger('deleteOld').timeBased().everyDays(1).atHour(3).create();
  console.log('The sheet: ' + SpreadsheetApp.openById(store.getProperty('SHEET_ID')).getUrl());
  console.log('The screenshots: ' + DriveApp.getFolderById(store.getProperty('FOLDER_ID')).getUrl());
}

/** Opened in a browser it only says that it is there. */
function doGet() {
  return answer({ ok: true, about: 'SMS Space feedback' });
}

function doPost(event) {
  var text = event && event.postData && event.postData.contents;
  if (!text || text.length > MAX_BODY) return answer({ ok: false, error: 'invalid' });
  var given;
  try { given = JSON.parse(text); } catch (e) { return answer({ ok: false, error: 'invalid' }); }
  var entry = read(given);
  if (!entry) return answer({ ok: false, error: 'invalid' });
  if (looksLikeSpam(given, entry)) return answer({ ok: false, error: 'blocked' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return answer({ ok: false, error: 'busy' });
  try {
    var seen = CacheService.getScriptCache();
    // A second try of one that did arrive.
    var before = seen.get('id-' + entry.id);
    if (before) return answer({ ok: true, pictures: Number(before) - 1 });
    if (!hasRoom()) return answer({ ok: false, error: 'busy' });
    var sheet = openSheet();
    var links = savePictures(given.pictures, entry.id);
    sheet.appendRow([new Date(), TYPES[entry.type], plain(entry.message), entry.often, entry.to, plain(entry.sample), plain(entry.details), plain(entry.email), links.join('\n'), 'New', entry.id]);
    SpreadsheetApp.flush();
    seen.put('id-' + entry.id, String(links.length + 1), 21600);
  } catch (e) {
    console.error('Not saved: ' + e.message);
    return answer({ ok: false, error: 'failed' });
  } finally {
    lock.releaseLock();
  }
  notify(entry);
  return answer({ ok: true, pictures: links.length });
}

/** Only the fields we know, cut to size; null when one that is needed is missing. */
function read(given) {
  if (!given || typeof given !== 'object') return null;
  var field = function (name, max) { return typeof given[name] === 'string' ? given[name].trim().slice(0, max) : ''; };
  var entry = { id: field('id', 32), type: field('type', 10), message: field('message', 3000), sample: field('sample', 800), details: field('details', 800), email: field('email', 120) };
  if (!/^[0-9a-f]{32}$/.test(entry.id) || !Object.prototype.hasOwnProperty.call(TYPES, entry.type) || Math.max(entry.message.length, entry.sample.length) < 5) return null;
  // Only words of ours, whatever was sent.
  entry.often = pick(OFTEN, given.often);
  entry.to = pick(PLACES, given.to);
  if (entry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(entry.email)) return null;
  return entry;
}

function pick(list, key) {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(list, key) ? list[key] : '';
}

function looksLikeSpam(given, entry) {
  if (given.extra) return true;
  if (!(given.seconds >= MIN_SECONDS)) return true;
  return ((entry.message + ' ' + entry.sample).match(/https?:\/\/|www\./gi) || []).length > MAX_LINKS;
}

/**
 * Keeps what is really a JPEG of a sensible size, which is all the page sends, and gives back the links. A picture that can't be
 * saved never costs the person their words: the page is told how many were kept.
 */
function savePictures(given, id) {
  var links = [];
  if (!Array.isArray(given)) return links;
  given.slice(0, MAX_PICTURES).forEach(function (text, index) {
    try {
      if (typeof text !== 'string' || text.length > MAX_PICTURE_BYTES * 1.4) return;
      var bytes = Utilities.base64Decode(text);
      // Bytes are signed here: FF D8 FF is how every JPEG begins.
      if (bytes.length > MAX_PICTURE_BYTES || bytes[0] !== -1 || bytes[1] !== -40 || bytes[2] !== -1) return;
      if (!hasRoomFor('PICTURES', MAX_PICTURES_PER_DAY)) return;
      var name = 'feedback-' + id.slice(0, 8) + '-' + (index + 1) + '.jpg';
      links.push(openFolder().createFile(Utilities.newBlob(bytes, 'image/jpeg', name)).getUrl());
    } catch (e) {
      console.error('A picture was not saved: ' + e.message);
    }
  });
  return links;
}

/** Counts one more of [what] today, unless the day is full. */
function hasRoomFor(what, most) {
  var store = PropertiesService.getScriptProperties();
  var day = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
  var count = JSON.parse(store.getProperty(what) || '{}');
  if (count.day !== day) count = { day: day, n: 0 };
  if (count.n >= most) return false;
  count.n++;
  store.setProperty(what, JSON.stringify(count));
  return true;
}

/** At most so many in an hour and a day, from everybody together: a flood can't fill the sheet or the mailbox. Called under the lock. */
function hasRoom() {
  var store = PropertiesService.getScriptProperties();
  var now = new Date();
  var hour = Utilities.formatDate(now, 'UTC', 'yyyyMMddHH');
  var day = hour.slice(0, 8);
  var count = JSON.parse(store.getProperty('COUNT') || '{}');
  if (count.hour !== hour) { count.hour = hour; count.inHour = 0; }
  if (count.day !== day) { count.day = day; count.inDay = 0; }
  if (count.inHour >= MAX_PER_HOUR || count.inDay >= MAX_PER_DAY) return false;
  count.inHour++;
  count.inDay++;
  store.setProperty('COUNT', JSON.stringify(count));
  return true;
}

/** Text stays text: a cell that starts with one of these would be run as a formula. */
function plain(text) {
  return /^[=+\-@\t\r']/.test(text) ? "'" + text : text;
}

/** Says that something came and where to read it. The words stay in the sheet, so they are gone everywhere when it is cleaned. */
function notify(entry) {
  try {
    if (MailApp.getRemainingDailyQuota() < 5) return;
    var url = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getUrl();
    MailApp.sendEmail(NOTIFY, 'SMS Space feedback: ' + TYPES[entry.type], 'New feedback came in' + (entry.email ? ', and an answer is wanted' : '') + '.\n\nRead it here:\n' + url);
  } catch (e) {
    // It is saved, which is what the person was told.
    console.error('No email: ' + e.message);
  }
}

/**
 * Every night: entries older than KEEP_DAYS go, as the privacy policy says, and every screenshot that no row has any more. So to delete
 * one entry sooner, delete its row: its screenshots follow by the next night.
 */
function deleteOld() {
  var sheet = openSheet();
  deleteOldRows(sheet);
  deleteLoosePictures(sheet);
}

function deleteOldRows(sheet) {
  var rows = sheet.getLastRow() - 1;
  if (rows < 1) return;
  var before = Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000;
  var dates = sheet.getRange(2, 1, rows, 1).getValues();
  // From the end, so a row that goes does not move the ones still to be looked at.
  for (var i = rows - 1; i >= 0; i--) {
    if (dates[i][0] instanceof Date && dates[i][0].getTime() < before) sheet.deleteRow(i + 2);
  }
}

function deleteLoosePictures(sheet) {
  var rows = sheet.getLastRow() - 1;
  var links = rows < 1 ? '' : sheet.getRange(2, PICTURES_COLUMN, rows, 1).getValues().join('\n');
  var files = openFolder().getFiles();
  // One that is just being saved has no row yet.
  var before = Date.now() - 60 * 60 * 1000;
  while (files.hasNext()) {
    var file = files.next();
    if (links.indexOf(file.getId()) < 0 && file.getDateCreated().getTime() < before) file.setTrashed(true);
  }
}

function openFolder() {
  return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'));
}

function openSheet() {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Feedback');
}

function answer(what) {
  return ContentService.createTextOutput(JSON.stringify(what)).setMimeType(ContentService.MimeType.JSON);
}
