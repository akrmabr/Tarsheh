// ALMSA Tarsheh: send applicant details to Google Apps Script.
// The PDF is generated server-side by Google Docs to avoid blank PDFs on phones.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzDp8H-URq35lJG4s60gY-w2vKBxumrvT5izunDhSEP80JBKjR9Y3nUWeOCgRI_sJgcrg/exec";
const form = document.getElementById("nominationForm");

form?.addEventListener("submit", async function (e) {
  e.preventDefault();
  const status = document.getElementById("status");
  const button = form.querySelector('button[type="submit"],button:not([type])');
  if (!form.reportValidity()) return;

  if (APPS_SCRIPT_URL.includes("PASTE_YOUR_")) {
    status.textContent = "بوابة الاستقبال قيد الإعداد. لم يتم إرسال الطلب بعد.";
    return;
  }

  button.disabled = true;
  button.textContent = "جارٍ إرسال طلبك…";
  status.textContent = "يرجى الانتظار وعدم إغلاق الصفحة.";

  try {
    const data = new FormData(form);
    const fields = {};
    for (const [key, value] of data.entries()) {
      if (typeof value === "string" && !key.startsWith("_")) fields[key] = value;
    }

    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ fields })
    });

    // no-cors does not expose the server response; this confirms handoff only.
    window.location.href = "success.html";
  } catch (err) {
    console.error(err);
    status.textContent = "تعذر إرسال الطلب. تحقق من اتصال الإنترنت وحاول مرة أخرى.";
    button.disabled = false;
    button.textContent = "إرسال طلب الترشح";
  }
});
