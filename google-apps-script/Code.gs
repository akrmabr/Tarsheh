const ADMIN_EMAIL = "akrmabrahymk@gmail.com";
const DRIVE_FOLDER_NAME = "ALMSA - طلبات الترشح للمكتب الرياضي";

function doPost(e) {
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const fields = payload.fields || {};
    const pdfBase64 = String(payload.pdfBase64 || "");
    if (!fields.full_name || !fields.student_id || !pdfBase64) {
      throw new Error("بيانات الطلب أو ملف PDF غير مكتمل.");
    }
    if (pdfBase64.length > 11000000) {
      throw new Error("حجم ملف PDF أكبر من الحد المسموح.");
    }

    const bytes = Utilities.base64Decode(pdfBase64);
    const pdf = Utilities.newBlob(bytes, "application/pdf", safeFileName(fields.full_name) + "-ALMSA.pdf");
    const folder = getOrCreateFolder_();
    const savedFile = folder.createFile(pdf);

    const labels = {
      full_name: "الاسم الرباعي",
      student_id: "الرقم الجامعي",
      phone: "رقم الهاتف",
      email: "البريد الإلكتروني",
      level: "المستوى الدراسي",
      position: "المنصب",
      bio: "نبذة عن المتقدم",
      manifesto: "البرنامج الانتخابي"
    };
    const lines = Object.keys(labels).map(function (key) {
      return labels[key] + ": " + String(fields[key] || "—");
    });
    lines.push("", "رابط نسخة PDF في Google Drive:", savedFile.getUrl());

    GmailApp.sendEmail(
      ADMIN_EMAIL,
      "طلب ترشح جديد - المكتب الرياضي ALMSA",
      lines.join("\n"),
      { attachments: [pdf], name: "بوابة ترشيحات ALMSA" }
    );

    return jsonOutput_({ ok: true, fileId: savedFile.getId() });
  } catch (err) {
    console.error(err);
    return jsonOutput_({ ok: false, error: String(err.message || err) });
  }
}

function getOrCreateFolder_() {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function safeFileName(value) {
  return String(value || "Applicant").replace(/[\\/:*?"<>|]/g, "-").slice(0, 80);
}

function jsonOutput_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
