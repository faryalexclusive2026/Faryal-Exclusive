// Paste this whole file in script.google.com (signed in as faryalexclusive2026@gmail.com)
var SECRET = 'c52a732374d50c8fc2fc9fd16fa3c4aa';
var TO = 'faryalexclusive2026@gmail.com';

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.key !== SECRET) return ContentService.createTextOutput('denied');
    MailApp.sendEmail({ to: TO, subject: d.subject, body: d.body });
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  }
}
