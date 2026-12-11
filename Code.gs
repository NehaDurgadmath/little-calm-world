/**
 * The shared galaxy's memory: a Google Sheet.
 * Every new story lands in the "stars" tab with its box unticked.
 * Tick "show" and it shines for everyone. Untick to take it down.
 */
const TAB = 'stars';
const SHOW_STRAIGHT_AWAY = false; // true = no checking first (not advised for a public page)
const MAX_WORDS = 99;
const MAX_LETTERS = 700;
const MAX_PER_MINUTE = 20;
const NOT_PUBLIC = /(https?:\/\/|www\.|\S+@\S+\.\S+|\d[\d\s-]{7,}\d)/i;
const HEAVY = /(suicid|kill\s+(my\s?self|me\b)|killing\s+my\s?self|(want|going)\s+to\s+die|wanna\s+die|self[\s-]?harm|(hurt|cut|harm)(ing)?\s+my\s?self|end(ing)?\s+(my\s+life|it\s+all))/i;

function tab_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(TAB);
  if (!sheet) {
    sheet = book.insertSheet(TAB);
    sheet.appendRow(['id', 'when', 'story', 'show']);
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(3, 520);
  }
  return sheet;
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

/** The website asks for stars: send only the ticked ones. */
function doGet() {
  const zone = Session.getScriptTimeZone();
  const stars = tab_()
    .getDataRange()
    .getValues()
    .slice(1)
    .filter((row) => row[3] === true)
    .slice(-300)
    .map((row) => ({
      text: String(row[2]),
      day: row[1] instanceof Date ? Utilities.formatDate(row[1], zone, 'd MMM yyyy') : ''
    }));
  return reply_({ stars: stars });
}

/** Someone adds a star. */
function doPost(e) {
  let text = '';
  try {
    text = String(JSON.parse(e.postData.contents).text || '').replace(/\s+/g, ' ').trim();
  } catch (err) {
    return reply_({ ok: false });
  }
  if (!text || text.length > MAX_LETTERS || text.split(' ').length > MAX_WORDS) return reply_({ ok: false });
  if (NOT_PUBLIC.test(text) || HEAVY.test(text)) return reply_({ ok: false });

  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const cache = CacheService.getScriptCache();
    const minute = 'count-' + Math.floor(Date.now() / 60000);
    const count = Number(cache.get(minute) || 0);
    if (count >= MAX_PER_MINUTE) return reply_({ ok: false });
    cache.put(minute, String(count + 1), 120);

    const sheet = tab_();
    // a leading = + - @ would be read by Sheets as a formula
    const safe = /^[=+\-@]/.test(text) ? "'" + text : text;
    sheet.appendRow([Utilities.getUuid(), new Date(), safe]);
    const box = sheet.getRange(sheet.getLastRow(), 4);
    box.insertCheckboxes();
    box.setValue(SHOW_STRAIGHT_AWAY);
    return reply_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
