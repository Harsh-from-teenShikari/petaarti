"use client";

import { useState } from "react";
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
  { icon: "◈", label: "Dashboard", active: true },
  { icon: "☰", label: "Menu Manager", active: false },
  { icon: "♦", label: "Dietary Guard", active: false },
  { icon: "✦", label: "AI Concierge", active: false },
  { icon: "◎", label: "GhostCrowd", active: false },
  { icon: "⚡", label: "Table Calls", active: false },
  { icon: "⚙", label: "Settings", active: false },
];

const TABLE_REQUESTS = [
  { table: 3, type: "water", time: "1m ago", status: "pending" },
  { table: 7, type: "waiter", time: "3m ago", status: "pending" },
  { table: 12, type: "bill", time: "5m ago", status: "acknowledged" },
];

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState("Dashboard");

  return (
    <div className={styles.dashboardLayout}>
      {/* Sidebar */}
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
            <button
              key={item.label}
              className={`${styles.navItem} ${activeNav === item.label ? styles.navActive : ""}`}
              onClick={() => setActiveNav(item.label)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </button>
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

      {/* Main Content */}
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

        {/* Stats Grid */}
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
          {/* Activity Feed */}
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

          {/* Active Table Requests */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Table Requests</h3>
            <div className={styles.tableList}>
              {TABLE_REQUESTS.map((r, i) => (
                <div key={i} className={styles.tableRow}>
                  <div className={styles.tableInfo}>
                    <span className={styles.tableNum}>Table {r.table}</span>
                    <span className={styles.tableType}>
                      {r.type === "water" ? "💧" : r.type === "waiter" ? "🙋" : "💳"} {r.type}
                    </span>
                  </div>
                  <div className={styles.tableActions}>
                    <span className={styles.tableTime}>{r.time}</span>
                    {r.status === "pending" ? (
                      <button className="btn btn-sm btn-primary">Acknowledge</button>
                    ) : (
                      <span className="badge badge-success">Acknowledged</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className={styles.quickActions}>
          <h3 className={styles.panelTitle}>Quick Actions</h3>
          <div className={styles.quickGrid}>
            <button className={styles.quickCard}>
              <span>🔄</span> <span>Sync Menu</span>
            </button>
            <button className={styles.quickCard}>
              <span>📊</span> <span>View Reports</span>
            </button>
            <button className={styles.quickCard}>
              <span>🔗</span> <span>Generate QR</span>
            </button>
            <button className={styles.quickCard}>
              <span>⚙️</span> <span>API Settings</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
