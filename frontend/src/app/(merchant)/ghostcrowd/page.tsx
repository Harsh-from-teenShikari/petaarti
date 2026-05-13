"use client";

import Link from "next/link";
import { useState } from "react";
import { DEMO_MERCHANT_ID, routes } from "../../../lib/routes";
import styles from "./ghostcrowd.module.css";

const DEMO_APPS = [
  {
    id: "1", name: "Priya Sharma", instagram: "@priya_eats", email: "priya@gmail.com",
    followers: 45200, engagement_rate: 3.2, ghost_score: 72, fake_pct: 28,
    audience_geo: { Mumbai: 42, Delhi: 18, Bangalore: 12 },
    status: "pending",
    patterns: [],
    created_at: "2026-05-10",
  },
  {
    id: "2", name: "FoodieVibes", instagram: "@foodie_vibes", email: "foodie@mail.com",
    followers: 128000, engagement_rate: 0.4, ghost_score: 22, fake_pct: 78,
    audience_geo: { Jakarta: 35, Unknown: 40, Mumbai: 5 },
    status: "pending",
    patterns: ["Very low engagement for follower count", "Extremely low comment-to-like ratio", "Suspiciously round follower count"],
    created_at: "2026-05-09",
  },
  {
    id: "3", name: "Cafe Hopper Raj", instagram: "@rajcafehops", email: "raj@food.blog",
    followers: 8900, engagement_rate: 5.1, ghost_score: 85, fake_pct: 15,
    audience_geo: { Pune: 55, Mumbai: 25, Nashik: 10 },
    status: "approved",
    patterns: [],
    created_at: "2026-05-08",
  },
  {
    id: "4", name: "MunchQueen", instagram: "@munchqueen", email: "mq@insta.com",
    followers: 320000, engagement_rate: 12.5, ghost_score: 18, fake_pct: 82,
    audience_geo: { Unknown: 60, "United States": 20, Mumbai: 2 },
    status: "rejected",
    patterns: ["Abnormally high engagement rate", "Suspiciously round follower count"],
    created_at: "2026-05-07",
  },
];

type App = typeof DEMO_APPS[0];

const SIDEBAR_NAV = [
  { icon: "◈", label: "Dashboard", href: routes.dashboard, active: false },
  { icon: "☰", label: "Menu Manager", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "♦", label: "Dietary Guard", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "✦", label: "AI Concierge", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "◎", label: "GhostCrowd", href: routes.ghostcrowd, active: true },
  { icon: "⚡", label: "Table Calls", href: routes.table(DEMO_MERCHANT_ID), active: false },
];

function ScoreRing({ score }: { score: number }) {
  const color = score >= 60 ? "var(--success)" : score >= 40 ? "var(--warning)" : "var(--danger)";
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className={styles.scoreRing}>
      <svg width="88" height="88" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="4" />
        <circle cx="40" cy="40" r="36" fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 40 40)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <span className={styles.scoreValue} style={{ color }}>{score}</span>
    </div>
  );
}

export default function GhostCrowdPage() {
  const [apps, setApps] = useState(DEMO_APPS);
  const [selected, setSelected] = useState<App | null>(null);
  const [filter, setFilter] = useState("all");

  const filtered = apps.filter(a => filter === "all" || a.status === filter);

  const handleDecision = (id: string, status: string) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    setSelected(null);
  };

  return (
    <div className={styles.gcPage}>
      {/* Reuse dashboard sidebar pattern */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Link href={routes.dashboard} className={styles.logo}>
            <span className={styles.logoMark}>P</span>
            <span className={styles.logoText}>petaarti</span>
          </Link>
        </div>
        <nav className={styles.sidebarNav}>
          {SIDEBAR_NAV.map(item => (
            <Link
              key={item.label}
              href={item.href}
              className={`${styles.navItem} ${item.active ? styles.navActive : ""}`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      <main className={styles.main}>
        <header className={styles.topBar}>
          <div>
            <h1>GhostCrowd</h1>
            <p>Vet influencer collaborations. Protect your inventory.</p>
          </div>
        </header>

        {/* Filter Tabs */}
        <div className={styles.filterTabs}>
          {[
            { key: "all", label: "All", count: apps.length },
            { key: "pending", label: "Pending", count: apps.filter(a => a.status === "pending").length },
            { key: "approved", label: "Approved", count: apps.filter(a => a.status === "approved").length },
            { key: "rejected", label: "Rejected", count: apps.filter(a => a.status === "rejected").length },
          ].map(f => (
            <button key={f.key} className={`${styles.filterTab} ${filter === f.key ? styles.filterActive : ""}`} onClick={() => setFilter(f.key)}>
              {f.label} <span className={styles.filterCount}>{f.count}</span>
            </button>
          ))}
        </div>

        {/* Applications List */}
        <div className={styles.appList}>
          {filtered.map(app => (
            <div key={app.id} className={styles.appCard} onClick={() => setSelected(app)}>
              <div className={styles.appInfo}>
                <div className={styles.appAvatar}>{app.name[0]}</div>
                <div>
                  <span className={styles.appName}>{app.name}</span>
                  <span className={styles.appHandle}>{app.instagram}</span>
                </div>
              </div>
              <div className={styles.appMetrics}>
                <div className={styles.metric}>
                  <span className={styles.metricVal}>{(app.followers / 1000).toFixed(1)}K</span>
                  <span className={styles.metricLabel}>Followers</span>
                </div>
                <div className={styles.metric}>
                  <span className={styles.metricVal}>{app.engagement_rate}%</span>
                  <span className={styles.metricLabel}>Engagement</span>
                </div>
                <div className={styles.metric}>
                  <span className={`${styles.metricVal} ${app.ghost_score >= 60 ? styles.scoreGood : app.ghost_score >= 40 ? styles.scoreWarn : styles.scoreBad}`}>
                    {app.ghost_score}
                  </span>
                  <span className={styles.metricLabel}>Ghost Score</span>
                </div>
              </div>
              <span className={`badge ${app.status === "approved" ? "badge-success" : app.status === "rejected" ? "badge-danger" : "badge-warning"}`}>
                {app.status}
              </span>
            </div>
          ))}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className={styles.detailOverlay} onClick={() => setSelected(null)}>
            <div className={styles.detailPanel} onClick={e => e.stopPropagation()}>
              <div className={styles.detailHeader}>
                <div>
                  <h2>{selected.name}</h2>
                  <span className={styles.appHandle}>{selected.instagram}</span>
                </div>
                <button className={styles.closeBtn} onClick={() => setSelected(null)}>✕</button>
              </div>

              <div className={styles.detailScore}>
                <ScoreRing score={selected.ghost_score} />
                <div>
                  <span className={styles.detailLabel}>Ghost Score</span>
                  <span className={`${styles.recommendation} ${selected.ghost_score >= 60 ? styles.recApprove : styles.recReject}`}>
                    {selected.ghost_score >= 60 ? "✓ Recommend Approve" : "✗ Recommend Reject"}
                  </span>
                </div>
              </div>

              <div className={styles.detailGrid}>
                <div className={styles.detailStat}>
                  <span className={styles.detailStatVal}>{(selected.followers / 1000).toFixed(1)}K</span>
                  <span>Followers</span>
                </div>
                <div className={styles.detailStat}>
                  <span className={styles.detailStatVal}>{selected.engagement_rate}%</span>
                  <span>Engagement</span>
                </div>
                <div className={styles.detailStat}>
                  <span className={styles.detailStatVal} style={{ color: "var(--danger)" }}>{selected.fake_pct}%</span>
                  <span>Fake Followers</span>
                </div>
              </div>

              {/* Audience Geo */}
              <div className={styles.detailSection}>
                <h4>Audience Geography</h4>
                <div className={styles.geoList}>
                  {Object.entries(selected.audience_geo).map(([city, pct]) => (
                    <div key={city} className={styles.geoRow}>
                      <span>{city}</span>
                      <div className={styles.geoBar}>
                        <div className={styles.geoFill} style={{ width: `${pct}%` }} />
                      </div>
                      <span>{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suspicious Patterns */}
              {selected.patterns.length > 0 && (
                <div className={styles.detailSection}>
                  <h4>⚠️ Suspicious Patterns</h4>
                  <ul className={styles.patternList}>
                    {selected.patterns.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}

              {/* Actions */}
              {selected.status === "pending" && (
                <div className={styles.detailActions}>
                  <button className="btn btn-primary" onClick={() => handleDecision(selected.id, "approved")}>✓ Approve</button>
                  <button className="btn btn-danger" onClick={() => handleDecision(selected.id, "rejected")}>✗ Reject</button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
