import React, { useState, useMemo } from "react";
import { CreditCard, Search, Check, AlertTriangle, Receipt, Send, BadgeCheck } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { AdminShell } from "../components/AdminShell.jsx";
import { Card, Button, Chip, Stat, Modal, Field, Input, Select, Avatar, useToast, Empty } from "../components/ui.jsx";
import { receiptHTML, openPrintable } from "../data/printable.js";

export function AdminSubscriptions() {
  const { students, groupById, subFor, isPaidThisMonth, overdueStudents, paidStudents, recordPayment, setFee, currentMonth, sendNotification } = useStore();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all"); // all | paid | overdue
  const [payFor, setPayFor] = useState(null);
  const [amount, setAmount] = useState(0);

  const month = currentMonth();
  const overdue = overdueStudents(month);
  const paid = paidStudents(month);
  const overdueIds = new Set(overdue.map((s) => s.id));

  const rows = useMemo(() => students.filter((s) => {
    const mq = s.name.toLowerCase().includes(q.toLowerCase()) || s.code.toLowerCase().includes(q.toLowerCase());
    const paidNow = isPaidThisMonth(s.id, month);
    const mf = filter === "all" || (filter === "paid" && paidNow) || (filter === "overdue" && overdueIds.has(s.id));
    return mq && mf;
  }), [students, q, filter, month, isPaidThisMonth, overdueIds]);

  const openPay = (s) => { setPayFor(s); setAmount(subFor(s.id)?.fee || 300); };
  const confirmPay = () => {
    const r = recordPayment(payFor.id, Number(amount), month);
    setPayFor(null);
    toast("Payment recorded · receipt " + r.receiptNo, "green");
    openPrintable(receiptHTML(r));
  };

  return (
    <AdminShell title="Subscriptions" subtitle={`Month ${month}`}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 20 }} className="admin-4">
        <Stat label="Paid this month" value={paid.length} icon={BadgeCheck} tone="#0F7B3E" onClick={() => setFilter("paid")} />
        <Stat label="Overdue" value={overdue.length} icon={AlertTriangle} tone="var(--red)" onClick={() => setFilter("overdue")} sub="tap to review" />
        <Stat label="Collected" value={paid.reduce((a, s) => a + (subFor(s.id)?.payments?.find((p) => p.month === month)?.amount || 0), 0) + " EGP"} icon={CreditCard} />
      </div>

      <Card pad={16} style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <Search size={17} color="var(--muted)" style={{ position: "absolute", left: 13, top: 13 }} />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or ID…" style={{ paddingLeft: 40 }} />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[["all", "All"], ["paid", "Paid"], ["overdue", "Overdue"]].map(([k, l]) => (
              <button key={k} onClick={() => setFilter(k)} style={{ padding: "9px 15px", borderRadius: 99, border: `1px solid ${filter === k ? "var(--green)" : "var(--line)"}`, background: filter === k ? "var(--green)" : "var(--paper)", color: filter === k ? "#FBF9F4" : "var(--green)", fontWeight: 600, fontSize: 13.5 }}>{l}</button>
            ))}
          </div>
        </div>
      </Card>

      {filter === "overdue" && overdue.length > 0 && (
        <Card pad={16} style={{ marginBottom: 18, background: "var(--amber-soft)", borderColor: "#EAD9AE" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <span style={{ fontSize: 14, color: "#6B4E12", fontWeight: 600 }}>{overdue.length} students overdue for {month}. Send a reminder to all?</span>
            <Button size="sm" variant="brass" icon={Send} onClick={() => { overdue.forEach((s) => sendNotification({ type: "payment", studentId: s.id, channel: "whatsapp", message: `Reminder: ${month} subscription is due.` })); toast(`Reminders queued for ${overdue.length}`, "green"); }}>Send all reminders</Button>
          </div>
        </Card>
      )}

      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 680 }}>
            <thead><tr style={{ background: "var(--ivory)" }}>{["Student", "Group", "Fee", "Status", "Actions"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((s) => {
                const sub = subFor(s.id);
                const paidNow = isPaidThisMonth(s.id, month);
                const g = groupById(s.groupId);
                return (
                  <tr key={s.id} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={td}><div style={{ display: "flex", alignItems: "center", gap: 11 }}><Avatar name={s.name} size={34} /><div><div style={{ fontWeight: 600, color: "var(--green)", fontSize: 14 }}>{s.name}</div><div className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>{s.code}</div></div></div></td>
                    <td style={td}><span style={{ fontSize: 13, color: "var(--muted)" }}>{g?.code || "—"}</span></td>
                    <td style={td}><span style={{ fontWeight: 600, color: "var(--green)" }}>{sub?.fee || "—"} EGP</span></td>
                    <td style={td}>{paidNow ? <Chip tone="green" dot>Paid</Chip> : <Chip tone="red" dot>Overdue</Chip>}</td>
                    <td style={td}>
                      {paidNow
                        ? <Button size="sm" variant="ghost" icon={Receipt} onClick={() => { const p = sub.payments.find((x) => x.month === month); openPrintable(receiptHTML({ receiptNo: p.receiptNo, studentId: s.id, studentName: s.name, amount: p.amount, date: p.date, month, center: "Special 1 — Hady Attia" })); }}>Receipt</Button>
                        : <Button size="sm" icon={Check} onClick={() => openPay(s)}>Record payment</Button>}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={5}><Empty icon={Search} title="No students match" body="Try a different search or filter." /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!payFor} onClose={() => setPayFor(null)} title="Record payment">
        {payFor && <>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}><Avatar name={payFor.name} size={44} /><div><div style={{ fontWeight: 700, color: "var(--green)", fontSize: 16 }}>{payFor.name}</div><div className="mono" style={{ fontSize: 12, color: "var(--muted)" }}>{payFor.code} · {month}</div></div></div>
          <Field label="Amount (EGP)"><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>A printable receipt with an auto-generated number opens after you confirm.</p>
          <div style={{ display: "flex", gap: 12 }}><Button full icon={Receipt} onClick={confirmPay}>Confirm & print receipt</Button><Button variant="ghost" onClick={() => setPayFor(null)}>Cancel</Button></div>
        </>}
      </Modal>
    </AdminShell>
  );
}

const th = { textAlign: "left", padding: "13px 18px", fontSize: 11.5, letterSpacing: .5, color: "var(--muted)", fontWeight: 700, textTransform: "uppercase", borderBottom: "1px solid var(--line)" };
const td = { padding: "12px 18px" };
