"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { DEMO_MERCHANT_ID, routes } from "../../../lib/routes";
import { api, TableRequest } from "../../../lib/api";
import styles from "./dashboard.module.css";

const STATS = [
  { label: "Today's Revenue", value: "₹48,290", change: "+12.4%", up: true },
  { label: "Orders Served", value: "156", change: "+8.2%", up: true },
  { label: "AI Upsells", value: "23", change: "+34%", up: true },
  { label: "Table Requests", value: "12", change: "−3", up: false },
];

const ALERTS = [
  { type: "danger" as const, time: "2m ago", text: "Allergy alert blocked for Table 7 — Peanut detected in Pad Thai" },
  { type: "success" as const, time: "15m ago", text: "GhostCrowd flagged @foodie_vibes — 78% fake followers" },
  { type: "warning" as const, time: "30m ago", text: "Low stock: Cold Brew (3 left) — pushing Hot Latte instead" },
  { type: "info" as const, time: "1h ago", text: "AI Concierge recommended Truffle Pasta to 5 customers — 3 converted" },
];

const MENU_NAV = [
  { icon: "◈", label: "Dashboard", href: routes.dashboard, active: true },
  { icon: "☰", label: "Menu Manager", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "♦", label: "Dietary Guard", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "✦", label: "AI Concierge", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "◎", label: "GhostCrowd", href: routes.ghostcrowd, active: false },
  { icon: "⚡", label: "Table Calls", href: routes.table(DEMO_MERCHANT_ID), active: false },
  { icon: "⚙", label: "Settings", href: routes.dashboard, active: false },
];

const QUICK_ACTIONS = [
  { icon: "🔄", label: "Sync Menu", href: routes.menu(DEMO_MERCHANT_ID) },
  { icon: "📊", label: "View Reports", href: routes.ghostcrowd },
  { icon: "🔗", label: "Generate QR", href: routes.table(DEMO_MERCHANT_ID) },
  { icon: "⚙️", label: "API Settings", href: routes.dashboard },
];

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tableRequests, setTableRequests] = useState<TableRequest[]>([]);

  useEffect(() => {
    async function loadRequests() {
      try {
        const token = await api.auth.getDemoToken();
        const merchantId = api.auth.getMerchantIdFromToken(token) || DEMO_MERCHANT_ID;
        const data = await api.table.getActive(merchantId, token);
        setTableRequests(data);
      } catch (err) {
        console.error("Failed to fetch table requests", err);
      }
    }

    loadRequests();
    const interval = setInterval(loadRequests, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.dashboardLayout}>
      <aside className={`${styles.sidebar} ${sidebarOpen ? "" : styles.sidebarCollapsed}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>P</span>
            {sidebarOpen && <span className={styles.logoText}>petaarti</span>}
          </div>
          <button className={styles.collapseBtn} onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? "◁" : "▷"}
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          {MENU_NAV.map(item => (
            <Link
              key={item.label}
              href={item.href}
              className={`${styles.navItem} ${item.active ? styles.navActive : ""}`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.cafeInfo}>
            {sidebarOpen && (
              <>
                <span className={styles.cafeLabel}>Demo Cafe</span>
                <span className={styles.planBadge}>Pro Plan</span>
              </>
            )}
          </div>
        </div>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Dashboard</h1>
            <p className={styles.pageSubtitle}>Real-time overview of your cafe operations</p>
          </div>
          <div className={styles.topBarActions}>
            <span className={styles.syncStatus}>
              <span className="glow-dot glow-dot-success" /> Petpooja Synced
            </span>
          </div>
        </header>

        <div className={styles.statsGrid}>
          {STATS.map((s, i) => (
            <div key={i} className={styles.statCard}>
              <span className={styles.statLabel}>{s.label}</span>
              <span className={styles.statValue}>{s.value}</span>
              <span className={`${styles.statChange} ${s.up ? styles.statUp : styles.statDown}`}>
                {s.change}
              </span>
            </div>
          ))}
        </div>

        <div className={styles.gridRow}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Activity Feed</h3>
            <div className={styles.alertList}>
              {ALERTS.map((a, i) => (
                <div key={i} className={styles.alertRow}>
                  <span className={styles.alertDot} data-type={a.type} />
                  <div className={styles.alertContent}>
                    <span className={styles.alertText}>{a.text}</span>
                    <span className={styles.alertTime}>{a.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Table Requests</h3>
            <div className={styles.tableList}>
              {tableRequests.length === 0 ? (
                <div style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No active table requests right now.</div>
              ) : tableRequests.map((r) => (
                <div key={r.id} className={styles.tableRow}>
                  <div className={styles.tableInfo}>
                    <span className={styles.tableNum}>Table {r.table_number}</span>
                    <span className={styles.tableType}>
                      {r.request_type === "water" ? "💧" : r.request_type === "waiter" ? "🙋" : "💳"} {r.request_type}
                    </span>
                  </div>
                  <div className={styles.tableActions}>
                    <span className={styles.tableTime}>
                      {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {r.status === "pending" ? (
                      <Link href={routes.table(DEMO_MERCHANT_ID)} className="btn btn-sm btn-primary">Open</Link>
                    ) : (
                      <span className="badge badge-success">Acknowledged</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.quickActions}>
          <h3 className={styles.panelTitle}>Quick Actions</h3>
          <div className={styles.quickGrid}>
            {QUICK_ACTIONS.map(action => (
              <Link key={action.label} href={action.href} className={styles.quickCard}>
                <span>{action.icon}</span> <span>{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
