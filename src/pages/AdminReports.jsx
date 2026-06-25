import React, { useState } from "react";
import { BarChart3, Search, Printer, Send } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { AdminShell } from "../components/AdminShell.jsx";
import { Card, Button, Chip, Select, Input, Avatar, useToast, Empty } from "../components/ui.jsx";
import { reportHTML, openPrintable } from "../data/printable.js";

export function AdminReports() {
  const { students, groupById, studentReport, sendNotification, CENTER_NAME } = useStore();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [range, setRange] = useState("week");

  const rows = students.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.code.toLowerCase().includes(q.toLowerCase())).slice(0, 40);

  const buildRep = (s) => {
    const rep = studentReport(s.id, range);
    return { ...rep, studentName: s.name, group: groupById(s.groupId)?.label, range, center: CENTER_NAME };
  };
  const print = (s) => openPrintable(reportHTML(buildRep(s)));
  const share = (s) => { sendNotification({ type: "general", studentId: s.id, channel: "whatsapp", message: `${range === "week" ? "Weekly" : "Monthly"} report for ${s.name} is ready.` }); toast("Report shared with parent", "green"); };

  return (
    <AdminShell title="Reports" subtitle="Weekly & monthly performance — export or share"
      action={<Select value={range} onChange={(e) => setRange(e.target.value)} style={{ maxWidth: 180 }}><option value="week">Weekly</option><option value="month">Monthly</option></Select>}>
      <Card pad={16} style={{ marginBottom: 18 }}>
        <div style={{ position: "relative" }}>
          <Search size={17} color="var(--muted)" style={{ position: "absolute", left: 13, top: 13 }} />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student…" style={{ paddingLeft: 40 }} />
        </div>
      </Card>

      {rows.length === 0 ? <Empty icon={BarChart3} title="No students match" body="Try a different name." /> :
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 14 }}>
          {rows.map((s) => {
            const rep = studentReport(s.id, range);
            return (
              <Card key={s.id} pad={18}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <Avatar name={s.name} size={40} />
                  <div style={{ minWidth: 0 }}><div style={{ fontWeight: 700, color: "var(--green)", fontSize: 15 }}>{s.name}</div><div className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>{s.code}</div></div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 14 }}>
                  <Mini label="Attended" value={rep.attended} />
                  <Mini label="Absent" value={rep.absent} tone="var(--red)" />
                  <Mini label="Rate" value={rep.attendancePct == null ? "—" : rep.attendancePct + "%"} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <Chip tone={rep.commitment === "Excellent" ? "green" : rep.commitment === "Good" ? "brass" : "red"}>{rep.commitment}</Chip>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>Avg {rep.avgGrade == null ? "—" : rep.avgGrade + "%"}</span>
                </div>
                <div style={{ display: "flex", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                  <Button size="sm" variant="ghost" icon={Printer} onClick={() => print(s)}>Export PDF</Button>
                  <Button size="sm" variant="ghost" icon={Send} onClick={() => share(s)}>Share</Button>
                </div>
              </Card>
            );
          })}
        </div>}
    </AdminShell>
  );
}

function Mini({ label, value, tone = "var(--green)" }) {
  return (
    <div style={{ background: "var(--ivory)", borderRadius: 10, padding: "10px 8px", textAlign: "center", border: "1px solid var(--line)" }}>
      <div style={{ fontFamily: "'Fraunces',serif", fontSize: 20, fontWeight: 600, color: tone, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>{label}</div>
    </div>
  );
}
