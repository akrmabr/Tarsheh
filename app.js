// ALMSA Tarsheh: submit applicant details. No applicant photo is collected.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyu6aHty3eyhBUo7-OeBNhKfrAHHXW_reJjqkdE3wyQF7G2PBTcCRcgxq3hhiauP8NG/exec";
const form = document.getElementById("nominationForm");
form?.addEventListener("submit", async function(e) {
  e.preventDefault();
  const status = document.getElementById("status");
  const button = form.querySelector('button[type="submit"],button:not([type])');
  if (!form.reportValidity()) return;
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
      headers: {"Content-Type":"text/plain;charset=utf-8"},
      body: JSON.stringify({fields})
    });
    window.location.href = "success.html";
  } catch (err) {
    console.error(err);
    status.textContent = "تعذر إرسال الطلب. تحقق من اتصال الإنترنت وحاول مرة أخرى.";
    button.disabled = false;
    button.textContent = "إرسال طلب الترشح";
  }
});
