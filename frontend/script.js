console.log("SCRIPT LOADED");

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM READY");

  const btn = document.getElementById("createBtn");
  const qrResult = document.getElementById("qrResult");

  btn.addEventListener("click", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const available_copies = Number(document.getElementById("copies").value);

    if (!title || !author || !available_copies) {
      alert("Completează title, author și copies!");
      return;
    }

    try {
      console.log("Sending request...");

      const res = await fetch("http://localhost:3000/api/librarian/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author, available_copies }),
      });

      const data = await res.json();
      console.log("Response:", data);

      if (!res.ok) {
        alert(data.message || "Eroare la creare carte");
        return;
      }

      qrResult.innerHTML = `
        <h5>QR Code</h5>
        ${data.qr_image ? `<img src="${data.qr_image}" width="200" />` : ""}
        <p><b>${data.qr_code || ""}</b></p>
      `;

    } catch (err) {
      console.error(err);
      alert("Nu pot contacta backend-ul. Verifică dacă rulează serverul pe port 3000.");
    }
  });
});