const ADMIN_EMAIL = "akrmabrahymk@gmail.com";
const DRIVE_FOLDER_NAME = "ALMSA - طلبات الترشح للمكتب الرياضي";

function doPost(e) {
  let tempDocId = null;
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const fields = payload.fields || {};
    if (!fields.full_name || !fields.student_id) {
      throw new Error("بيانات الطلب الأساسية غير مكتملة.");
    }

    const labels = [
      ["full_name", "الاسم الرباعي"],
      ["student_id", "الرقم الجامعي"],
      ["phone", "رقم الهاتف"],
      ["email", "البريد الإلكتروني"],
      ["level", "المستوى الدراسي"],
      ["position", "المنصب المراد الترشح له"],
      ["bio", "نبذة عن المتقدم"],
      ["manifesto", "البرنامج الانتخابي"]
    ];

    // Generate the PDF on Google's servers to avoid blank PDFs on low-memory phones.
    const doc = DocumentApp.create("طلب ترشح - " + safeFileName(fields.full_name));
    tempDocId = doc.getId();
    const body = doc.getBody();
    body.setMarginTop(45).setMarginBottom(45).setMarginLeft(48).setMarginRight(48);

    const heading = body.appendParagraph("رابطة طلاب كلية الطب والعلوم الصحية – جامعة السلام");
    heading.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    heading.editAsText().setBold(true).setFontSize(16);

    const subheading = body.appendParagraph("طلب ترشح للمكتب الرياضي");
    subheading.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    subheading.editAsText().setBold(true).setFontSize(14);

    body.appendParagraph(" ");
    labels.forEach(function(item) {
      const paragraph = body.appendParagraph(item[1] + ": " + String(fields[item[0]] || "—"));
      paragraph.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
      paragraph.setSpacingAfter(10);
      paragraph.editAsText().setFontSize(12);
    });

    const dateLine = body.appendParagraph("تاريخ التقديم: " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm"));
    dateLine.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    dateLine.editAsText().setFontSize(10).setForegroundColor("#777777");
    doc.saveAndClose();

    const pdf = DriveApp.getFileById(tempDocId).getAs(MimeType.PDF)
      .setName(safeFileName(fields.full_name) + "-ALMSA.pdf");
    const folder = getOrCreateFolder_();
    const savedFile = folder.createFile(pdf);

    const messageLines = labels.map(function(item) {
      return item[1] + ": " + String(fields[item[0]] || "—");
    });
    messageLines.push("", "رابط نسخة PDF في Google Drive:", savedFile.getUrl());

    GmailApp.sendEmail(
      ADMIN_EMAIL,
      "طلب ترشح جديد - المكتب الرياضي ALMSA",
      messageLines.join("\n"),
      { attachments: [pdf], name: "بوابة ترشيحات ALMSA" }
    );

    DriveApp.getFileById(tempDocId).setTrashed(true);
    return jsonOutput_({ ok: true, fileId: savedFile.getId() });
  } catch (err) {
    console.error(err);
    if (tempDocId) {
      try { DriveApp.getFileById(tempDocId).setTrashed(true); } catch (cleanupError) {}
    }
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