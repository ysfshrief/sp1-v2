// Printable documents (receipts, reports) without a PDF dependency:
// we open a clean print window styled for A4/receipt and let the browser
// "Save as PDF" or print directly. Works offline and on mobile.

const BRAND = {
  green: "#0B3D2E", brass: "#B8893A", ink: "#14201B", muted: "#6B7B72", line: "#E3DECF", ivory: "#FBF9F4",
};

function frame(title, inner) {
  return `<!DOCTYPE html><html><head><meta charset="utf8"><title>${title}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    @page { margin: 16mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: ${BRAND.ink}; margin: 0; padding: 24px; }
    .doc { max-width: 720px; margin: 0 auto; }
    .seal { width: 54px; height: 54px; border-radius: 50%; border: 2px solid ${BRAND.brass}; display: flex; align-items: center; justify-content: center; color: ${BRAND.green}; font-weight: 800; font-size: 20px; font-family: Georgia, serif; }
    h1 { font-family: Georgia, serif; color: ${BRAND.green}; margin: 0; }
    .muted { color: ${BRAND.muted}; }
    .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid ${BRAND.line}; }
    .row b { color: ${BRAND.green}; }
    .total { background: ${BRAND.green}; color: #fff; border-radius: 12px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; margin-top: 18px; }
    .total .amt { font-size: 26px; font-weight: 800; font-family: Georgia, serif; }
    .head { display: flex; align-items: center; gap: 14px; border-bottom: 2px solid ${BRAND.green}; padding-bottom: 16px; margin-bottom: 20px; }
    .stamp { color: ${BRAND.brass}; letter-spacing: 2px; font-size: 11px; text-transform: uppercase; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid ${BRAND.line}; font-size: 14px; }
    th { color: ${BRAND.muted}; font-size: 11px; text-transform: uppercase; letter-spacing: .5px; }
    .btn { margin: 20px auto 0; display: block; background: ${BRAND.green}; color: #fff; border: none; padding: 12px 22px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; }
    @media print { .noprint { display: none !important; } body { padding: 0; } }
  </style></head><body><div class="doc">${inner}
  <button class="btn noprint" onclick="window.print()">Print / Save as PDF</button>
  </div></body></html>`;
}

export function receiptHTML(r) {
  const inner = `
    <div class="head">
      <div class="seal">S1</div>
      <div>
        <div class="stamp">Official Receipt</div>
        <h1>${r.center}</h1>
      </div>
      <div style="margin-left:auto;text-align:right">
        <div class="muted" style="font-size:12px">Receipt No.</div>
        <div style="font-family:monospace;font-weight:700;color:${BRAND.green}">${r.receiptNo}</div>
      </div>
    </div>
    <div class="row"><span class="muted">Student</span><b>${r.studentName}</b></div>
    <div class="row"><span class="muted">For month</span><b>${r.month}</b></div>
    <div class="row"><span class="muted">Date</span><b>${r.date}</b></div>
    <div class="row"><span class="muted">Payment method</span><b>Cash</b></div>
    <div class="total"><span>Amount paid</span><span class="amt">${r.amount} EGP</span></div>
    <p class="muted" style="margin-top:22px;font-size:12.5px">Thank you. Keep this receipt as proof of payment for the stated month. Issued by ${r.center}.</p>
  `;
  return frame("Receipt " + r.receiptNo, inner);
}

export function reportHTML(rep) {
  const gradeRows = rep.grades.length
    ? rep.grades.map((g) => `<tr><td>${g.label}</td><td>${g.score}/${g.max}</td><td>${g.date}</td></tr>`).join("")
    : `<tr><td colspan="3" class="muted">No grades in this period.</td></tr>`;
  const inner = `
    <div class="head">
      <div class="seal">S1</div>
      <div>
        <div class="stamp">${rep.range === "week" ? "Weekly" : "Monthly"} Report</div>
        <h1>${rep.center}</h1>
      </div>
    </div>
    <div class="row"><span class="muted">Student</span><b>${rep.studentName}</b></div>
    <div class="row"><span class="muted">Group</span><b>${rep.group || "—"}</b></div>
    <div class="row"><span class="muted">Period</span><b>${rep.range === "week" ? "Last 7 days" : "Last 30 days"}</b></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0">
      <div style="background:${BRAND.ivory};border:1px solid ${BRAND.line};border-radius:12px;padding:14px;text-align:center"><div style="font-size:26px;font-weight:800;color:${BRAND.green};font-family:Georgia,serif">${rep.attended}</div><div class="muted" style="font-size:12px">lessons attended</div></div>
      <div style="background:${BRAND.ivory};border:1px solid ${BRAND.line};border-radius:12px;padding:14px;text-align:center"><div style="font-size:26px;font-weight:800;color:${BRAND.green};font-family:Georgia,serif">${rep.absent}</div><div class="muted" style="font-size:12px">absences</div></div>
      <div style="background:${BRAND.ivory};border:1px solid ${BRAND.line};border-radius:12px;padding:14px;text-align:center"><div style="font-size:26px;font-weight:800;color:${BRAND.green};font-family:Georgia,serif">${rep.attendancePct == null ? "—" : rep.attendancePct + "%"}</div><div class="muted" style="font-size:12px">attendance</div></div>
    </div>
    <h3 style="color:${BRAND.green};font-family:Georgia,serif;margin:18px 0 6px">Grades</h3>
    <table><thead><tr><th>Assessment</th><th>Score</th><th>Date</th></tr></thead><tbody>${gradeRows}</tbody></table>
    <div class="row" style="margin-top:18px"><span class="muted">Average grade</span><b>${rep.avgGrade == null ? "—" : rep.avgGrade + "%"}</b></div>
    <div class="row"><span class="muted">Commitment level</span><b>${rep.commitment}</b></div>
    <div class="row"><span class="muted">Subscription</span><b>${rep.paid ? "Paid this month" : "Payment due"}</b></div>
  `;
  return frame(rep.range + " report — " + rep.studentName, inner);
}

export function openPrintable(html) {
  const w = window.open("", "_blank");
  if (!w) { alert("Please allow pop-ups to print or save the document."); return; }
  w.document.write(html);
  w.document.close();
}
