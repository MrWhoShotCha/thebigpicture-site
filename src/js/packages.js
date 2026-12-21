// Services page: each package card opens a breakdown of what's included and what it costs.
(() => {
  const dlg = document.getElementById("pkg");
  const dataEl = document.getElementById("pkg-data");
  if (!dlg || !dataEl) return;
  const services = JSON.parse(dataEl.textContent);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  // Deposit is 50% of the lowest number in a price like "$1,800–$3,000" or "$950".
  const deposit = (price) => {
    const m = String(price).match(/\$([\d,]+)/);
    return m ? money(parseInt(m[1].replace(/,/g, ""), 10) / 2) : "";
  };
  const num = (price) => { const m = String(price).match(/\$([\d,]+)/); return m ? parseInt(m[1].replace(/,/g, ""), 10) : 0; };
  const list = (items) => `<ul class="pkg-list">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  let opener = null;
  const termsEl = document.getElementById("pkgTerms");
  const defaultTerms = termsEl ? termsEl.innerHTML : "";

  function open(svcId, tierIndex, btn) {
    const s = services.find((x) => x.id === svcId);
    const t = s && s.tiers[tierIndex];
    if (!t) return;
    opener = btn;
    $("pkgService").textContent = s.name;
    $("pkgTitle").textContent = t.name;
    $("pkgPrice").textContent = t.price || "";
    let html = "";
    if (t.options && t.options.length) {
      html += list(t.details || []);
      html += `<div class="pkg-options">${t.options.map((o) => `
        <div class="pkg-opt">
          <h3>${esc(o.label)}</h3>
          <div class="pkg-opt-price">${esc(o.price)}${o.note ? ` <span class="pkg-save">${esc(o.note)}</span>` : ""}</div>
          ${list(o.items || [])}
          <p class="pkg-dep">Deposit to book: ${esc(deposit(o.price))}</p>
        </div>`).join("")}</div>`;
    } else {
      html += list(t.details || []);
      const dep = /\$/.test(t.price || "") ? deposit(t.price) : "";
      if (s.payNote && /\$/.test(t.price || "")) html += `<p class="pkg-dep">${esc(s.payNote)}: ${esc(String(t.price).replace(/\s*\/\s*month/, ""))}</p>`;
      const base = num(t.price);
      if (s.multiMonth && base) {
        const rows = [{ months: 1, off: 0, pay: "Month-to-month" }, ...s.multiMonth].map((m) => {
          const per = base * (1 - m.off / 100);
          const due = /up front/i.test(m.pay) ? `${money(per * m.months)} due to start` : `${money(per * m.months)} total`;
          return `<tr><th scope="row">${m.months} month${m.months > 1 ? "s" : ""}<span class="pkg-pay">${esc(m.pay || "")}</span></th><td>${money(per)} / month</td><td>${due}</td><td>${m.off ? `<span class="pkg-save">Save ${m.off}% · ${money(base * m.months - per * m.months)}</span>` : ""}</td></tr>`;
        }).join("");
        html += `<div class="pkg-multi"><h3>Book more months, save more</h3><div class="pkg-table-wrap"><table class="pkg-table">${rows}</table></div></div>`;
      }
      else html += dep ? `<p class="pkg-dep">Deposit to book: ${esc(dep)}${/–|\+/.test(t.price) ? " (from)" : ""}</p>` : `<p class="pkg-dep">Priced after a quick call about what you need.</p>`;
    }
    $("pkgBody").innerHTML = html;
    if (termsEl) termsEl.innerHTML = s.terms && s.terms.length ? s.terms.map((x) => `<li>${esc(x)}</li>`).join("") : defaultTerms;
    $("pkgBook").href = `/book/?service=${encodeURIComponent(s.book)}&package=${encodeURIComponent(s.name + " · " + t.name)}`;
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    $("pkgClose").focus();
  }

  function close() {
    if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
  }

  dlg.addEventListener("close", () => { if (opener) opener.focus(); });
  $("pkgClose").addEventListener("click", close);
  // Clicking the dark area around the panel closes it.
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  document.querySelectorAll(".tier-btn").forEach((b) => b.addEventListener("click", () => open(b.dataset.svc, Number(b.dataset.tier), b)));
})();
