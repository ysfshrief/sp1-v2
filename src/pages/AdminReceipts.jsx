import React, { useState } from "react";
import { Receipt, Search, Printer } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { AdminShell } from "../components/AdminShell.jsx";
import { Card, Button, Chip, Input, Empty } from "../components/ui.jsx";
import { receiptHTML, openPrintable } from "../data/printable.js";

export function AdminReceipts() {
  const { receipts } = useStore();
  const [q, setQ] = useState("");
  const rows = receipts.filter((r) => r.studentName.toLowerCase().includes(q.toLowerCase()) || r.receiptNo.toLowerCase().includes(q.toLowerCase()));

  return (
    <AdminShell title="Receipts" subtitle={`${receipts.length} issued`}>
      <Card pad={16} style={{ marginBottom: 18 }}>
        <div style={{ position: "relative" }}>
          <Search size={17} color="var(--muted)" style={{ position: "absolute", left: 13, top: 13 }} />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by receipt number or student…" style={{ paddingLeft: 40 }} />
        </div>
      </Card>

      {rows.length === 0 ? <Empty icon={Receipt} title="No receipts yet" body="Receipts appear here automatically when you record a payment in Subscriptions." /> :
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
          {rows.map((r) => (
            <Card key={r.receiptNo} pad={18}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: 11, background: "var(--sage-soft)", display: "grid", placeItems: "center" }}><Receipt size={20} color="var(--green)" /></div>
                <Chip tone="green" dot>Paid</Chip>
              </div>
              <div className="mono" style={{ fontSize: 13, color: "var(--brass)", fontWeight: 600 }}>{r.receiptNo}</div>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 18, color: "var(--green)", margin: "4px 0 2px" }}>{r.studentName}</div>
              <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{r.month} · {r.date}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                <span style={{ fontFamily: "'Fraunces',serif", fontSize: 22, fontWeight: 600, color: "var(--green)" }}>{r.amount} EGP</span>
                <Button size="sm" variant="ghost" icon={Printer} onClick={() => openPrintable(receiptHTML(r))}>Print</Button>
              </div>
            </Card>
          ))}
        </div>}
    </AdminShell>
  );
}
