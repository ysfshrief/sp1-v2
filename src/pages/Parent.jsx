import React, { useState } from "react";
import { ScanLine, CreditCard, BarChart3, BadgeCheck, UserX, TrendingUp, Printer, Video, ClipboardCheck, GraduationCap } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { ConsoleShell } from "../components/ConsoleShell.jsx";
import { Card, Chip, Button, Stat, Avatar, Select, Empty } from "../components/ui.jsx";
import { ContentViewer } from "../components/ContentViewer.jsx";
import { reportHTML, receiptHTML, openPrintable } from "../data/printable.js";
import { fmtTime } from "../data/seed.js";

// Parents can have multiple children — pick which one to view.
function useChild() {
  const { currentParent, studentById } = useStore();
  const ids = currentParent?.studentIds || [];
  const [sel, setSel] = useState(ids[0]);
  const child = studentById(sel || ids[0]);
  return { child, ids, sel: sel || ids[0], setSel };
}

function ChildPicker({ ids, sel, setSel }) {
  const { studentById } = useStore();
  if (ids.length <= 1) return null;
  return (
    <Select value={sel} onChange={(e) => setSel(e.target.value)} style={{ maxWidth: 220 }}>
      {ids.map((id) => <option key={id} value={id}>{studentById(id)?.name}</option>)}
    </Select>
  );
}

export function ParentHome() {
  const { groupById, lessonsByGroup, attendanceRate, grades, go } = useStore();
  const { child, ids, sel, setSel } = useChild();
  if (!child) return <ConsoleShell role="parent" title="Overview"><Empty icon={GraduationCap} title="No child linked" body="Ask the secretary to link your account to your child." /></ConsoleShell>;
  const group = groupById(child.groupId);
  const latest = lessonsByGroup(child.groupId)[0];
  const rate = attendanceRate(child.id);
  const myGrades = grades.filter((g) => g.studentId === child.id).slice(-3).reverse();

  return (
    <ConsoleShell role="parent" title={`${child.name.split(" ")[0]}'s overview`} subtitle={`${group?.stage} · ${group?.label}`} action={<ChildPicker ids={ids} sel={sel} setSel={setSel} />}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 20 }} className="admin-4">
        <Stat label="Attendance" value={rate == null ? "—" : rate + "%"} icon={BadgeCheck} tone={rate >= 75 ? "#0F7B3E" : "var(--red)"} onClick={() => go("p-attendance")} />
        <Stat label="Subscription" value={child.balance === "Paid" ? "Paid" : "Due"} icon={CreditCard} tone={child.balance === "Paid" ? "#0F7B3E" : "var(--red)"} onClick={() => go("p-subscription")} />
        <Stat label="Avg grade" value={myGrades.length ? Math.round(myGrades.reduce((a, g) => a + (g.score / g.max) * 100, 0) / myGrades.length) + "%" : "—"} icon={TrendingUp} onClick={() => go("p-reports")} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }} className="admin-2col">
        <Card pad={20}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}><ClipboardCheck size={18} color="var(--green)" /><h3 style={{ fontSize: 18, color: "var(--green)" }}>This week's homework</h3></div>
          {latest ? <>
            <div style={{ fontFamily: "'Fraunces',serif", fontSize: 18, color: "var(--green)", marginBottom: 6 }}>{latest.title}</div>
            <p style={{ fontSize: 14, color: "var(--ink)", opacity: .82, lineHeight: 1.6, margin: "0 0 12px" }}>{latest.homework}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {latest.recitation && <Chip tone="sage">Recitation set</Chip>}
              {latest.examNext && <Chip tone="red" dot>Exam next lesson</Chip>}
            </div>
          </> : <p style={{ color: "var(--muted)", fontSize: 14 }}>No lesson published yet.</p>}
          <Button size="sm" variant="ghost" icon={Video} onClick={() => go("p-content")} style={{ marginTop: 16 }}>View lessons & videos</Button>
        </Card>

        <Card pad={20}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}><TrendingUp size={18} color="var(--green)" /><h3 style={{ fontSize: 18, color: "var(--green)" }}>Recent results</h3></div>
          {myGrades.length ? myGrades.map((g) => (
            <div key={g.id} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--line)" }}>
              <span style={{ fontSize: 13.5, color: "var(--ink)" }}>{g.label}</span>
              <span style={{ fontWeight: 700, color: g.score / g.max >= 0.6 ? "#0F7B3E" : "var(--red)" }}>{g.score}/{g.max}</span>
            </div>
          )) : <p style={{ color: "var(--muted)", fontSize: 14 }}>No marks yet.</p>}
        </Card>
      </div>
    </ConsoleShell>
  );
}

export function ParentAttendance() {
  const { attendance, groupById } = useStore();
  const { child, ids, sel, setSel } = useChild();
  if (!child) return <ConsoleShell role="parent" title="Attendance"><Empty icon={ScanLine} title="No child linked" body="Ask the secretary to link your account." /></ConsoleShell>;
  const records = Object.keys(attendance).sort((a, b) => b.localeCompare(a)).map((d) => ({ date: d, rec: attendance[d][child.id] })).filter((x) => x.rec);
  const present = records.filter((r) => r.rec.status !== "absent").length;

  return (
    <ConsoleShell role="parent" title={`${child.name.split(" ")[0]}'s attendance`} action={<ChildPicker ids={ids} sel={sel} setSel={setSel} />}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 20 }} className="admin-4">
        <Stat label="Sessions present" value={present} icon={BadgeCheck} tone="#0F7B3E" />
        <Stat label="Absences" value={records.length - present} icon={UserX} tone="var(--red)" />
        <Stat label="Rate" value={records.length ? Math.round((present / records.length) * 100) + "%" : "—"} icon={TrendingUp} />
      </div>
      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)" }}><h3 style={{ fontSize: 17, color: "var(--green)" }}>History</h3></div>
        {records.length === 0 ? <Empty icon={ScanLine} title="No attendance recorded yet" body="Records appear here after each lesson is taken." /> :
          records.map((r, i) => (
            <div key={r.date} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 18px", borderBottom: i < records.length - 1 ? "1px solid var(--line)" : "none" }}>
              <span style={{ fontSize: 14, color: "var(--ink)" }}>{new Date(r.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</span>
              {r.rec.status === "absent" ? <Chip tone="red" dot>Absent</Chip> : r.rec.status === "late" ? <Chip tone="brass" dot>Late · {r.rec.at}</Chip> : <Chip tone="green" dot>Present · {r.rec.at}</Chip>}
            </div>
          ))}
      </Card>
    </ConsoleShell>
  );
}

export function ParentSubscription() {
  const { subFor, isPaidThisMonth, currentMonth, receipts } = useStore();
  const { child, ids, sel, setSel } = useChild();
  if (!child) return <ConsoleShell role="parent" title="Subscription"><Empty icon={CreditCard} title="No child linked" body="Ask the secretary to link your account." /></ConsoleShell>;
  const sub = subFor(child.id);
  const paid = isPaidThisMonth(child.id, currentMonth());
  const myReceipts = receipts.filter((r) => r.studentId === child.id);

  return (
    <ConsoleShell role="parent" title={`${child.name.split(" ")[0]}'s subscription`} action={<ChildPicker ids={ids} sel={sel} setSel={setSel} />}>
      <Card pad={24} style={{ marginBottom: 18, background: paid ? "#DEF1E5" : "var(--amber-soft)", borderColor: paid ? "#BfE3CD" : "#EAD9AE" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 13, color: paid ? "#0F7B3E" : "#6B4E12", fontWeight: 700, marginBottom: 4 }}>{currentMonth()}</div>
            <div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, color: "var(--green)" }}>{paid ? "Paid this month" : "Payment due"}</div>
          </div>
          <div style={{ textAlign: "right" }}><div style={{ fontSize: 12, color: "var(--muted)" }}>Monthly fee</div><div style={{ fontFamily: "'Fraunces',serif", fontSize: 28, fontWeight: 600, color: "var(--green)" }}>{sub?.fee || "—"} EGP</div></div>
        </div>
      </Card>
      <h3 style={{ fontSize: 18, color: "var(--green)", margin: "0 0 12px" }}>Payment history</h3>
      {myReceipts.length === 0 ? <Empty icon={CreditCard} title="No payments yet" body="Receipts will appear here once a payment is recorded." /> :
        <div style={{ display: "grid", gap: 10 }}>
          {myReceipts.map((r) => (
            <Card key={r.receiptNo} pad={16}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div><div className="mono" style={{ fontSize: 12.5, color: "var(--brass)", fontWeight: 600 }}>{r.receiptNo}</div><div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 2 }}>{r.month} · {r.date}</div></div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ fontFamily: "'Fraunces',serif", fontSize: 18, fontWeight: 600, color: "var(--green)" }}>{r.amount} EGP</span><Button size="sm" variant="ghost" icon={Printer} onClick={() => openPrintable(receiptHTML(r))}>Receipt</Button></div>
              </div>
            </Card>
          ))}
        </div>}
    </ConsoleShell>
  );
}

export function ParentContent() {
  const { child, ids, sel, setSel } = useChild();
  return (
    <ConsoleShell role="parent" title="Lessons & videos" subtitle={child ? `${child.stage}` : ""} action={<ChildPicker ids={ids} sel={sel} setSel={setSel} />}>
      {child ? <ContentViewer stage={child.stage} /> : <Empty icon={Video} title="No child linked" body="Ask the secretary to link your account." />}
    </ConsoleShell>
  );
}

export function ParentReports() {
  const { studentReport, groupById, CENTER_NAME } = useStore();
  const { child, ids, sel, setSel } = useChild();
  const [range, setRange] = useState("week");
  if (!child) return <ConsoleShell role="parent" title="Reports"><Empty icon={BarChart3} title="No child linked" body="Ask the secretary to link your account." /></ConsoleShell>;
  const rep = studentReport(child.id, range);
  const full = { ...rep, studentName: child.name, group: groupById(child.groupId)?.label, range, center: CENTER_NAME };

  return (
    <ConsoleShell role="parent" title={`${child.name.split(" ")[0]}'s reports`}
      action={<div style={{ display: "flex", gap: 8 }}><Select value={range} onChange={(e) => setRange(e.target.value)} style={{ maxWidth: 150 }}><option value="week">Weekly</option><option value="month">Monthly</option></Select><ChildPicker ids={ids} sel={sel} setSel={setSel} /></div>}>
      <Card pad={24} style={{ marginBottom: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 18 }}>
          {[["Attended", rep.attended, "var(--green)"], ["Absent", rep.absent, "var(--red)"], ["Rate", rep.attendancePct == null ? "—" : rep.attendancePct + "%", "var(--green)"]].map(([l, v, t]) => (
            <div key={l} style={{ background: "var(--ivory)", borderRadius: 12, padding: "16px 10px", textAlign: "center", border: "1px solid var(--line)" }}>
              <div style={{ fontFamily: "'Fraunces',serif", fontSize: 26, fontWeight: 600, color: t, lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Chip tone={rep.commitment === "Excellent" ? "green" : rep.commitment === "Good" ? "brass" : "red"}>{rep.commitment}</Chip>
            <Chip tone="blue">Avg {rep.avgGrade == null ? "—" : rep.avgGrade + "%"}</Chip>
            <Chip tone={rep.paid ? "green" : "red"}>{rep.paid ? "Subscription paid" : "Payment due"}</Chip>
          </div>
          <Button size="sm" icon={Printer} onClick={() => openPrintable(reportHTML(full))}>Export PDF</Button>
        </div>
      </Card>
    </ConsoleShell>
  );
}
