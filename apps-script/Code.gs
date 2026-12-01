// Google Apps Script 서버 코드 (스프레드시트에 붙여 넣고 웹 앱으로 배포한다)
const SHEET_NAME = 'members';
const HEADERS = ['userid', 'name', 'email', 'createdAt', 'consent'];

// 웹 앱 주소를 브라우저에서 열었을 때 동작 확인용
function doGet() {
  return json_({ ok: true, message: '웹 앱이 동작 중입니다.' });
}

// 가입 요청 처리
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); // 동시에 두 명이 같은 아이디로 가입하는 것을 막는다
    const data = JSON.parse(e.postData.contents);

    const problem = validate_(data);
    if (problem) return json_({ ok: false, message: problem });

    const sheet = getSheet_();
    if (isDuplicate_(sheet, data.userid)) {
      return json_({ ok: false, message: '이미 사용 중인 아이디입니다.' });
    }

    sheet.appendRow([data.userid, data.name, data.email, new Date(), 'Y']);
    return json_({ ok: true, message: '가입이 완료되었습니다.' });
  } catch (err) {
    return json_({ ok: false, message: '서버 오류가 발생했습니다. 잠시 후 다시 시도하세요.' });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

// 서버 쪽 검사: 화면 검사를 우회해도 여기서 막는다
function validate_(data) {
  if (!data || typeof data.userid !== 'string') return '잘못된 요청입니다.';
  if (!/^[a-z0-9]{4,12}$/.test(data.userid)) return '아이디는 영문 소문자와 숫자 4~12자로 입력하세요.';
  if (typeof data.name !== 'string' || data.name.trim() === '' || data.name.length > 20) return '이름을 확인해 주세요.';
  if (typeof data.email !== 'string' || data.email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return '이메일 형식을 확인해 주세요.';
  if (data.consent !== true) return '개인정보 수집에 동의해야 가입할 수 있습니다.';
  return '';
}

function getSheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('members 시트가 없습니다. setupSheet를 먼저 실행하세요.');
  return sheet;
}

// 아이디 중복 확인 (숫자처럼 보이는 아이디도 문자로 비교한다)
function isDuplicate_(sheet, userid) {
  if (sheet.getLastRow() < 2) return false;
  const ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().flat().map(String);
  return ids.indexOf(userid) !== -1;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// 처음 한 번만 직접 실행한다: members 시트와 머리글 줄을 만든다
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
}
