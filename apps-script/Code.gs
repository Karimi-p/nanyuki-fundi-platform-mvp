/**
 * Nanyuki Fundi: Google Sheet backend.
 *
 * Deploy as a web app bound to the job-tracking spreadsheet
 * (Extensions > Apps Script inside the sheet). Full steps in README.md.
 *
 * Script properties (Project Settings > Script properties):
 *   SHARED_SECRET    required. Long random string, same as SHEET_SHARED_SECRET on the website.
 *   PHOTO_FOLDER_ID  optional. Drive folder ID for job photos. If unset, a folder
 *                    called "Nanyuki Fundi job photos" is created on first upload.
 *
 * Every request is a POST with a JSON body: { action, secret, ... }.
 * Responses are JSON: { ok: true, data } or { ok: false, error }.
 */

var JOBS_SHEET = 'Jobs';
var APPLICATIONS_SHEET = 'Fundi applications';

var JOB_HEADERS = [
  'Job ID', 'Timestamp', 'Customer', 'Phone', 'Service', 'Area', 'When',
  'Description', 'Status', 'Assigned fundi', 'Price (KES)', 'Paid', 'Photo', 'Language'
];
var APPLICATION_HEADERS = [
  'Application ID', 'Timestamp', 'Name', 'Phone', 'Trades', 'Area',
  'Experience (years)', 'Has national ID', 'Reference', 'Notes', 'Status'
];

var JOB_STATUSES = ['New', 'Confirmed', 'Assigned', 'Done', 'Cancelled'];
var APPLICATION_STATUSES = ['New', 'ID checked', 'References checked', 'Trial job', 'Approved', 'Declined'];
var PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
var MAX_PHOTO_BYTES = 1500000;

/** Run once from the editor after pasting this file: creates tabs, headers and dropdowns. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var jobs = ensureSheet_(ss, JOBS_SHEET, JOB_HEADERS);
  var apps = ensureSheet_(ss, APPLICATIONS_SHEET, APPLICATION_HEADERS);

  setDropdown_(jobs, 9, JOB_STATUSES);   // Status
  setDropdown_(jobs, 12, ['No', 'Yes']); // Paid
  setDropdown_(apps, 11, APPLICATION_STATUSES);

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHARED_SECRET')) {
    Logger.log('Now add SHARED_SECRET under Project Settings > Script properties.');
  }
}

function doGet() {
  // Health check only. No data is ever returned from GET.
  return json_({ ok: true, service: 'nanyuki-fundi' });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }

  var secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  if (!secret || secret.length < 24 || !safeEqual_(String(body.secret || ''), secret)) {
    return json_({ ok: false, error: 'unauthorized' });
  }

  try {
    switch (body.action) {
      case 'createJob':
        return json_({ ok: true, data: createJob_(body.job, body.photo) });
      case 'createApplication':
        return json_({ ok: true, data: createApplication_(body.application) });
      case 'listJobs':
        return json_({ ok: true, data: listJobs_(body.limit) });
      case 'updateJob':
        return json_(updateJob_(body.update));
      default:
        return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  }
}

function createJob_(job, photo) {
  if (!job || !/^NF-\d{6}-[2-9A-HJ-NP-Z]{4}$/.test(String(job.jobId))) throw new Error('bad job id');
  var photoUrl = photo ? savePhoto_(String(job.jobId), photo) : '';
  var row = [
    clean_(job.jobId, 20),
    new Date(),
    clean_(job.customer, 60),
    clean_(job.phone, 20),
    clean_(job.service, 60),
    clean_(job.area, 200),
    clean_(job.when, 80),
    clean_(job.description, 600),
    'New',
    '',
    '',
    'No',
    photoUrl,
    clean_(job.language, 2)
  ];
  withLock_(function () {
    var sheet = ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), JOBS_SHEET, JOB_HEADERS);
    // Newest first: insert under the header row.
    sheet.insertRowAfter(1);
    sheet.getRange(2, 1, 1, row.length).setValues([row]);
  });
  return { jobId: job.jobId };
}

function createApplication_(a) {
  if (!a || !/^FA-\d{6}-[2-9A-HJ-NP-Z]{4}$/.test(String(a.ref))) throw new Error('bad ref');
  var row = [
    clean_(a.ref, 20),
    new Date(),
    clean_(a.name, 60),
    clean_(a.phone, 20),
    clean_(a.trades, 200),
    clean_(a.area, 60),
    Math.max(0, Math.min(50, parseInt(a.years, 10) || 0)),
    a.hasId === 'Yes' ? 'Yes' : 'No',
    clean_(a.reference, 120),
    clean_(a.notes, 600),
    'New'
  ];
  withLock_(function () {
    var sheet = ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), APPLICATIONS_SHEET, APPLICATION_HEADERS);
    sheet.insertRowAfter(1);
    sheet.getRange(2, 1, 1, row.length).setValues([row]);
  });
  return { ref: a.ref };
}

function listJobs_(limit) {
  var n = Math.max(1, Math.min(500, parseInt(limit, 10) || 100));
  var sheet = ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), JOBS_SHEET, JOB_HEADERS);
  var rows = Math.min(n, sheet.getLastRow() - 1);
  if (rows < 1) return [];
  var tz = Session.getScriptTimeZone();
  var values = sheet.getRange(2, 1, rows, JOB_HEADERS.length).getValues();
  return values
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      return {
        jobId: String(r[0]),
        timestamp: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, 'd MMM yyyy, HH:mm') : String(r[1]),
        customer: String(r[2]),
        phone: String(r[3]),
        service: String(r[4]),
        area: String(r[5]),
        when: String(r[6]),
        description: String(r[7]),
        status: String(r[8]),
        assignedFundi: String(r[9]),
        price: String(r[10]),
        paid: String(r[11]),
        photo: String(r[12])
      };
    });
}

function updateJob_(u) {
  if (!u || !/^NF-\d{6}-[2-9A-HJ-NP-Z]{4}$/.test(String(u.jobId))) return { ok: false, error: 'bad_job_id' };
  if (JOB_STATUSES.indexOf(u.status) === -1) return { ok: false, error: 'bad_status' };
  if (!/^\d{0,7}$/.test(String(u.price || ''))) return { ok: false, error: 'bad_price' };

  var found = false;
  withLock_(function () {
    var sheet = ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), JOBS_SHEET, JOB_HEADERS);
    var match = sheet.getRange('A:A').createTextFinder(String(u.jobId)).matchEntireCell(true).findNext();
    if (!match) return;
    found = true;
    var row = match.getRow();
    sheet.getRange(row, 9, 1, 4).setValues([[
      u.status,
      clean_(u.assignedFundi, 80),
      u.price ? Number(u.price) : '',
      u.paid === 'Yes' ? 'Yes' : 'No'
    ]]);
  });
  return found ? { ok: true, data: { jobId: u.jobId } } : { ok: false, error: 'not_found' };
}

function savePhoto_(jobId, photo) {
  var ext = PHOTO_TYPES[photo.mimeType];
  if (!ext || typeof photo.base64 !== 'string') return '';
  var bytes = Utilities.base64Decode(photo.base64);
  if (bytes.length > MAX_PHOTO_BYTES) return '';
  var blob = Utilities.newBlob(bytes, photo.mimeType, jobId + '.' + ext);
  // Files stay private to the sheet owner; the link only works for people you share the folder with.
  var file = photoFolder_().createFile(blob);
  return file.getUrl();
}

function photoFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PHOTO_FOLDER_ID');
  if (id) return DriveApp.getFolderById(id);
  var folder = DriveApp.createFolder('Nanyuki Fundi job photos');
  props.setProperty('PHOTO_FOLDER_ID', folder.getId());
  return folder;
}

// ---------- helpers ----------

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function setDropdown_(sheet, column, values) {
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  sheet.getRange(2, column, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
}

/**
 * Text going into a cell: trimmed, length-capped, and never read as a
 * formula. A leading = + - @ would make Sheets evaluate it, so those
 * values get a leading apostrophe (Sheets hides it and shows plain text).
 */
function clean_(value, max) {
  var s = value === null || value === undefined ? '' : String(value);
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function safeEqual_(a, b) {
  var ha = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, a);
  var hb = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b);
  var diff = 0;
  for (var i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    fn();
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
