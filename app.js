// ALMSA Tarsheh: generate a PDF and send it through the Google Apps Script endpoint.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzDp8H-URq35lJG4s60gY-w2vKBxumrvT5izunDhSEP80JBKjR9Y3nUWeOCgRI_sJgcrg/exec";
const form = document.getElementById("nominationForm");

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

form?.addEventListener("submit", async function (e) {
  e.preventDefault();
  const status = document.getElementById("status");
  const button = form.querySelector('button[type="submit"],button:not([type])');
  if (!form.reportValidity()) return;

  if (APPS_SCRIPT_URL.includes("PASTE_YOUR_")) {
    status.textContent = "بوابة الاستقبال الجديدة قيد الإعداد. لم يتم إرسال الطلب بعد.";
    return;
  }
  if (typeof html2pdf === "undefined") {
    status.textContent = "تعذر تحميل أداة إنشاء PDF. تحقق من اتصال الإنترنت ثم أعد المحاولة.";
    return;
  }

  button.disabled = true;
  button.textContent = "جارٍ تجهيز ملف PDF وإرسال الطلب…";
  status.textContent = "يرجى الانتظار وعدم إغلاق الصفحة.";

  try {
    const data = new FormData(form);
    const fields = {};
    for (const [key, value] of data.entries()) {
      if (typeof value === "string" && !key.startsWith("_")) fields[key] = value;
    }

    const wrapper = document.createElement("div");
    wrapper.dir = "rtl";
    wrapper.style.cssText = "font-family:Arial,sans-serif;padding:28px;color:#20213d;width:720px;line-height:1.8;background:white";
    wrapper.innerHTML = '<h2 style="text-align:center;color:#642bd0">رابطة طلاب كلية الطب والعلوم الصحية – جامعة السلام</h2><h3 style="text-align:center">طلب ترشح للمكتب الرياضي</h3><hr>';
    const labels = {
      full_name: "الاسم الرباعي",
      student_id: "الرقم الجامعي",
      phone: "رقم الهاتف",
      email: "البريد الإلكتروني",
      level: "المستوى الدراسي",
      position: "المنصب المراد الترشح له",
      bio: "نبذة عن المتقدم",
      manifesto: "البرنامج الانتخابي"
    };
    for (const [key, label] of Object.entries(labels)) {
      const p = document.createElement("p");
      const b = document.createElement("strong");
      b.textContent = label + ": ";
      p.append(b, document.createTextNode(fields[key] || "—"));
      wrapper.appendChild(p);
    }
    const stamp = document.createElement("p");
    stamp.style.cssText = "color:#777;font-size:12px";
    stamp.textContent = "تاريخ التقديم: " + new Date().toLocaleString("ar");
    wrapper.appendChild(stamp);
    document.body.appendChild(wrapper);

    const pdfBlob = await html2pdf().set({
      margin: 10,
      filename: "ALMSA-Nomination.pdf",
      image: { type: "jpeg", quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
    }).from(wrapper).outputPdf("blob");
    wrapper.remove();

    const pdfBase64 = await blobToBase64(pdfBlob);
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ fields, pdfBase64 })
    });

    status.textContent = "تم تسليم الطلب إلى خدمة الاستقبال. ستتم مراجعة البريد الوارد ومجلد Google Drive للتأكد من وصول الملف.";
    button.textContent = "تم إرسال الطلب";
  } catch (err) {
    console.error(err);
    status.textContent = "تعذر الاتصال بخدمة الاستقبال. لم نتمكن من تأكيد إرسال الطلب؛ حاول مرة أخرى لاحقاً.";
    button.disabled = false;
    button.textContent = "إرسال طلب الترشح";
  }
});
