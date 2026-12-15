// ALMSA Tarsheh: submit applicant details and optional photo.
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyu6aHty3eyhBUo7-OeBNhKfrAHHXW_reJjqkdE3wyQF7G2PBTcCRcgxq3hhiauP8NG/exec";
const form = document.getElementById("nominationForm");

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

form?.addEventListener("submit", async function(e) {
  e.preventDefault();
  const status = document.getElementById("status");
  const button = form.querySelector('button[type="submit"],button:not([type])');
  if (!form.reportValidity()) return;

  button.disabled = true;
  button.textContent = "جارٍ تجهيز الطلب وإرساله…";
  status.textContent = "يرجى الانتظار وعدم إغلاق الصفحة.";

  try {
    const data = new FormData(form);
    const fields = {};
    for (const [key, value] of data.entries()) {
      if (typeof value === "string" && !key.startsWith("_")) fields[key] = value;
    }

    const photoFile = form.querySelector('input[name="photo"]')?.files?.[0];
    let photo = null;
    if (photoFile) {
      if (photoFile.size > 4 * 1024 * 1024) {
        throw new Error("حجم الصورة أكبر من 4 ميجابايت. اختر صورة أصغر.");
      }
      photo = {
        base64: await fileToBase64(photoFile),
        mimeType: photoFile.type || "image/jpeg",
        fileName: photoFile.name
      };
    }

    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {"Content-Type":"text/plain;charset=utf-8"},
      body: JSON.stringify({fields, photo})
    });

    window.location.href = "success.html";
  } catch (err) {
    console.error(err);
    status.textContent = err.message || "تعذر إرسال الطلب. تحقق من اتصال الإنترنت وحاول مرة أخرى.";
    button.disabled = false;
    button.textContent = "إرسال طلب الترشح";
  }
});
