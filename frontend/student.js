const API = "http://localhost:3000/api/student";

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[m]));
}

document.addEventListener("DOMContentLoaded", () => {
  const userIdEl = document.getElementById("userId");
  const qrEl = document.getElementById("qrCode");
  const checkoutIdEl = document.getElementById("checkoutId");

  const checkoutResult = document.getElementById("checkoutResult");
  const returnResult = document.getElementById("returnResult");

  const historyList = document.getElementById("historyList");
  const booksTable = document.getElementById("booksTable");

  document.getElementById("checkoutBtn").addEventListener("click", async () => {
    checkoutResult.innerHTML = "";
    const user_id = userIdEl.value.trim();
    const qr_code = qrEl.value.trim();

    if (!user_id || !qr_code) {
      alert("Completează user_id și qr_code!");
      return;
    }

    try {
      const res = await fetch(`${API}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id, qr_code })
      });
      const data = await res.json();

      if (!res.ok) {
        checkoutResult.innerHTML = `<div class="alert alert-danger">${esc(data.message || "Checkout failed")}</div>`;
        return;
      }

      if (data.position) {
        checkoutResult.innerHTML = `<div class="alert alert-info">${esc(data.message)}. Position: <b>${esc(data.position)}</b></div>`;
      } else {
        checkoutResult.innerHTML = `
          <div class="alert alert-success">
            ${esc(data.message)}<br/>
            Due date: <b>${esc(data.due_date)}</b><br/>
            Checkout ID: <b>${esc(data.checkout?._id)}</b>
          </div>`;
      }
    } catch (e) {
      console.error(e);
      checkoutResult.innerHTML = `<div class="alert alert-danger">Nu pot contacta backend-ul.</div>`;
    }
  });

  document.getElementById("returnBtn").addEventListener("click", async () => {
    returnResult.innerHTML = "";
    const checkout_id = checkoutIdEl.value.trim();
    if (!checkout_id) {
      alert("Completează checkout_id!");
      return;
    }

    try {
      const res = await fetch(`${API}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkout_id })
      });
      const data = await res.json();

      if (!res.ok) {
        returnResult.innerHTML = `<div class="alert alert-danger">${esc(data.message || "Return failed")}</div>`;
        return;
      }

      returnResult.innerHTML = `
        <div class="alert alert-success">
          ${esc(data.message)}<br/>
          Late fee: <b>${esc(data.lateFee ?? 0)}</b> lei
        </div>`;
    } catch (e) {
      console.error(e);
      returnResult.innerHTML = `<div class="alert alert-danger">Nu pot contacta backend-ul.</div>`;
    }
  });

  document.getElementById("historyBtn").addEventListener("click", async () => {
    historyList.innerHTML = "";
    const user_id = userIdEl.value.trim();
    if (!user_id) {
      alert("Completează user_id!");
      return;
    }

    try {
      const res = await fetch(`${API}/history/${user_id}`);
      const data = await res.json();

      if (!res.ok) {
        historyList.innerHTML = `<li class="list-group-item text-danger">${esc(data.message || "History failed")}</li>`;
        return;
      }

      if (!data.length) {
        historyList.innerHTML = `<li class="list-group-item">No checkouts yet.</li>`;
        return;
      }

      data.forEach(c => {
        const title = c.book_id?.title || "(unknown)";
        const due = c.due_date ? new Date(c.due_date).toLocaleString() : "";
        const returned = c.returned ? "✅ returned" : "⏳ active";
        const fee = c.late_fee ?? 0;

        const li = document.createElement("li");
        li.className = "list-group-item";
        li.innerHTML = `
          <b>${esc(title)}</b><br/>
          Due: ${esc(due)}<br/>
          Status: ${esc(returned)} | Fee: <b>${esc(fee)}</b> lei<br/>
          Checkout ID: <code>${esc(c._id)}</code>
        `;
        historyList.appendChild(li);
      });

    } catch (e) {
      console.error(e);
      historyList.innerHTML = `<li class="list-group-item text-danger">Nu pot contacta backend-ul.</li>`;
    }
  });

  document.getElementById("booksBtn").addEventListener("click", async () => {
    booksTable.innerHTML = "";
    try {
      const res = await fetch(`${API}/books`);
      const data = await res.json();

      if (!res.ok) {
        booksTable.innerHTML = `<div class="alert alert-danger">${esc(data.message || "Load books failed")}</div>`;
        return;
      }

      if (!data.length) {
        booksTable.innerHTML = `<div class="alert alert-info">No books.</div>`;
        return;
      }

      const rows = data.map(b => `
        <tr>
          <td>${esc(b.title)}</td>
          <td>${esc(b.author)}</td>
          <td><b>${esc(b.available_copies)}</b></td>
          <td><code>${esc(b.qr_code)}</code></td>
        </tr>
      `).join("");

      booksTable.innerHTML = `
        <table class="table table-striped">
          <thead>
            <tr><th>Title</th><th>Author</th><th>Available</th><th>QR</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>`;
    } catch (e) {
      console.error(e);
      booksTable.innerHTML = `<div class="alert alert-danger">Nu pot contacta backend-ul.</div>`;
    }
  });
});