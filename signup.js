// Apps Script 웹 앱 주소 (배포 후 받은 URL로 바꿔 넣는다)
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyowqAZW5LC7wzwY5Xo6UTyQaVdFnzB9GV_rHTZBGiGNowWgjMDElL_woscP1_gE-dJ/exec';

function isValidId(value) {
  return /^[a-z0-9]{4,12}$/.test(value);
}

function isValidEmail(value) {
  return value.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

$(function () {
  $('#signup-form').on('submit', function (e) {
    e.preventDefault();

    if (APPS_SCRIPT_URL.indexOf('여기에') !== -1) {
      $('#save-msg').text('설정 오류: signup.js의 APPS_SCRIPT_URL을 먼저 바꾸세요.');
      return;
    }

    const userid = $('#userid').val().trim();
    const name = $('#name').val().trim();
    const email = $('#email').val().trim();
    const consent = $('#consent').is(':checked');

    // 화면 검사 (서버에서도 한 번 더 검사한다)
    if (!isValidId(userid)) {
      $('#save-msg').text('아이디는 영문 소문자와 숫자 4~12자로 입력하세요.');
      return;
    }
    if (name === '' || name.length > 20) {
      $('#save-msg').text('이름을 확인해 주세요.');
      return;
    }
    if (!isValidEmail(email)) {
      $('#save-msg').text('이메일 형식을 확인해 주세요.');
      return;
    }
    if (!consent) {
      $('#save-msg').text('개인정보 수집에 동의해야 가입할 수 있습니다.');
      return;
    }

    $('#submit-btn').prop('disabled', true);
    $('#save-msg').text('전송 중입니다...');

    fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      // text/plain을 쓰면 브라우저의 사전 확인(preflight) 없이 바로 전송된다
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ userid: userid, name: name, email: email, consent: consent })
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        $('#save-msg').text(result.message);
        if (result.ok) { $('#signup-form')[0].reset(); }
      })
      .catch(function () {
        $('#save-msg').text('결과를 확인하지 못했습니다. 스프레드시트에 기록됐는지 확인한 뒤, 같은 아이디로 다시 시도하세요.');
      })
      .finally(function () {
        $('#submit-btn').prop('disabled', false);
      });
  });
});
