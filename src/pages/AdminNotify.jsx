import React from "react";
import { BellRing, MessageCircle, Mail, Smartphone, AlertTriangle, CreditCard } from "lucide-react";
import { useStore } from "../context/store.jsx";
import { AdminShell } from "../components/AdminShell.jsx";
import { Card, Chip, Empty } from "../components/ui.jsx";

const channelIcon = { whatsapp: MessageCircle, sms: Smartphone, push: BellRing, email: Mail };
const typeTone = { absence: "red", payment: "brass", general: "blue" };
const typeIcon = { absence: AlertTriangle, payment: CreditCard, general: BellRing };

export function AdminNotify() {
  const { notifications } = useStore();
  return (
    <AdminShell title="Notifications" subtitle="Every reminder and alert sent from the centre">
      <Card pad={16} style={{ marginBottom: 18, background: "var(--sage-soft)", borderColor: "#CADBD0" }}>
        <p style={{ fontSize: 13.5, color: "var(--green)", margin: 0, lineHeight: 1.55 }}>
          Notifications are built to be channel-agnostic. Today they're logged here; the same queue can connect to <strong>WhatsApp, SMS, push, or email</strong> by wiring a provider into the send step — no screens need to change.
        </p>
      </Card>

      {notifications.length === 0 ? <Empty icon={BellRing} title="Nothing sent yet" body="Absence and payment reminders you send will appear here with their delivery status." /> :
        <div style={{ display: "grid", gap: 10 }}>
          {notifications.map((n) => {
            const Ch = channelIcon[n.channel] || MessageCircle;
            const Ty = typeIcon[n.type] || BellRing;
            return (
              <Card key={n.id} pad={16}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: "var(--ivory-2)", display: "grid", placeItems: "center", flexShrink: 0 }}><Ty size={19} color="var(--green)" /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 3 }}>
                      <span style={{ fontWeight: 700, color: "var(--green)", fontSize: 14 }}>{n.studentName}</span>
                      <Chip tone={typeTone[n.type] || "blue"}>{n.type}</Chip>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--muted)" }}><Ch size={13} /> {n.channel}</span>
                    </div>
                    <div style={{ fontSize: 13.5, color: "var(--muted)" }}>{n.message}</div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <Chip tone={n.status === "sent" ? "green" : "brass"} dot>{n.status}</Chip>
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{new Date(n.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>}
    </AdminShell>
  );
}
