const ADMIN_EMAIL = "akrmabrahymk@gmail.com";
const DRIVE_FOLDER_NAME = "ALMSA - طلبات الترشح للمكتب الرياضي";

function doPost(e) {
  let tempDocId = null;
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const fields = payload.fields || {};
    if (!fields.full_name || !fields.student_id) throw new Error("بيانات الطلب الأساسية غير مكتملة.");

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

    const doc = DocumentApp.create("طلب ترشح - " + safeFileName(fields.full_name));
    tempDocId = doc.getId();
    const body = doc.getBody();
    body.setMarginTop(40).setMarginBottom(40).setMarginLeft(45).setMarginRight(45);

    const heading = body.appendParagraph("رابطة طلاب كلية الطب والعلوم الصحية – جامعة السلام");
    heading.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    heading.editAsText().setBold(true).setFontSize(15);

    const subheading = body.appendParagraph("طلب ترشح للمكتب الرياضي");
    subheading.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    subheading.editAsText().setBold(true).setFontSize(14);

    body.appendParagraph(" ");
    labels.forEach(function(item) {
      const p = body.appendParagraph(item[1] + ": " + String(fields[item[0]] || "—"));
      p.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
      p.setSpacingAfter(9);
      p.editAsText().setFontSize(12);
    });

    let photoBlob = null;
    if (payload.photo && payload.photo.base64) {
      const photoBytes = Utilities.base64Decode(payload.photo.base64);
      const mime = payload.photo.mimeType || "image/jpeg";
      photoBlob = Utilities.newBlob(photoBytes, mime, safeFileName(payload.photo.fileName || "applicant-photo"));
      body.appendParagraph("الصورة الشخصية:").setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
      const imageParagraph = body.appendParagraph("");
      imageParagraph.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      const inlineImage = imageParagraph.appendInlineImage(photoBlob);
      const maxWidth = 240;
      if (inlineImage.getWidth() > maxWidth) {
        const ratio = maxWidth / inlineImage.getWidth();
        inlineImage.setWidth(maxWidth).setHeight(Math.round(inlineImage.getHeight() * ratio));
      }
    }

    const dateLine = body.appendParagraph("تاريخ التقديم: " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm"));
    dateLine.setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
    dateLine.editAsText().setFontSize(10).setForegroundColor("#777777");
    doc.saveAndClose();

    const pdf = DriveApp.getFileById(tempDocId).getAs(MimeType.PDF)
      .setName(safeFileName(fields.full_name) + "-ALMSA.pdf");
    const folder = getOrCreateFolder_();
    const savedFile = folder.createFile(pdf);

    const lines = labels.map(function(item) {
      return item[1] + ": " + String(fields[item[0]] || "—");
    });
    lines.push("", "رابط نسخة PDF في Google Drive:", savedFile.getUrl());

    const attachments = [pdf];
    if (photoBlob) attachments.push(photoBlob.copyBlob().setName(safeFileName(fields.full_name) + "-photo"));

    GmailApp.sendEmail(ADMIN_EMAIL, "طلب ترشح جديد - المكتب الرياضي ALMSA",
      lines.join("\n"), {attachments: attachments, name: "بوابة ترشيحات ALMSA"});

    DriveApp.getFileById(tempDocId).setTrashed(true);
    return jsonOutput_({ok:true, fileId:savedFile.getId()});
  } catch (err) {
    console.error(err);
    if (tempDocId) {
      try { DriveApp.getFileById(tempDocId).setTrashed(true); } catch (cleanupError) {}
    }
    return jsonOutput_({ok:false, error:String(err.message || err)});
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