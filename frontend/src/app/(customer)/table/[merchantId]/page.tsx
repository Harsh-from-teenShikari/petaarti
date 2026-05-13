"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import styles from "./table.module.css";
import { DEMO_MERCHANT_ID, routes } from "../../../../lib/routes";

const ACTIONS = [
  { type: "waiter", icon: "🙋", label: "Call Waiter", desc: "A staff member will come to your table" },
  { type: "water", icon: "💧", label: "Water", desc: "Request water refills for your table" },
  { type: "bill", icon: "💳", label: "Get Bill", desc: "Request your bill for checkout" },
];

export default function TablePage() {
  const params = useParams<{ merchantId: string }>();
  const merchantId = params.merchantId || DEMO_MERCHANT_ID;
  const [sent, setSent] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  const handleAction = (type: string) => {
    setSent(type);
    setTimeout(() => setSent(null), 3000);
  };

  return (
    <div className={styles.tablePage}>
      <header className={styles.header}>
        <Link href={routes.menu(merchantId)} className={styles.cafeName}>☕ Demo Cafe</Link>
        <span className={styles.tableTag}>Table 5</span>
      </header>

      <div className={styles.content}>
        <h2 className={styles.title}>How can we help?</h2>
        <p className={styles.subtitle}>Tap a button below — your request goes directly to staff.</p>

        <div className={styles.actionGrid}>
          {ACTIONS.map(a => (
            <button
              key={a.type}
              className={`${styles.actionCard} ${sent === a.type ? styles.actionSent : ""}`}
              onClick={() => handleAction(a.type)}
              id={`table-action-${a.type}`}
            >
              <span className={styles.actionIcon}>{a.icon}</span>
              <span className={styles.actionLabel}>{a.label}</span>
              <span className={styles.actionDesc}>{a.desc}</span>
              {sent === a.type && <span className={styles.sentBadge}>✓ Sent!</span>}
            </button>
          ))}
        </div>

        <button className={styles.customTrigger} onClick={() => setShowCustom(!showCustom)}>
          ✏️ Custom Request
        </button>

        {showCustom && (
          <div className={styles.customPanel}>
            <input className="input" placeholder="Type your request..." value={custom} onChange={e => setCustom(e.target.value)} />
            <button className="btn btn-primary" style={{marginTop:8,width:"100%"}} onClick={() => { handleAction("custom"); setShowCustom(false); setCustom(""); }}>
              Send Request
            </button>
          </div>
        )}
      </div>

      <div className={styles.menuLink}>
        <Link href={routes.menu(merchantId)} className="btn btn-secondary" style={{width:"100%"}}>← Back to Menu</Link>
      </div>
    </div>
  );
}
