"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { DEMO_MERCHANT_ID, routes } from "../../../lib/routes";
import { api, InfluencerApp } from "../../../lib/api";
import styles from "./ghostcrowd.module.css";

const SIDEBAR_NAV = [
  { icon: "◈", label: "Dashboard", href: routes.dashboard, active: false },
  { icon: "☰", label: "Menu Manager", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "♦", label: "Dietary Guard", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "✦", label: "AI Concierge", href: routes.menu(DEMO_MERCHANT_ID), active: false },
  { icon: "◎", label: "GhostCrowd", href: routes.ghostcrowd, active: true },
  { icon: "⚡", label: "Table Calls", href: routes.table(DEMO_MERCHANT_ID), active: false },
];

function ScoreRing({ score }: { score: number }) {
  // Lower ghost score is better (good = low, bad = high)
  const color = score <= 40 ? "var(--success)" : score <= 60 ? "var(--warning)" : "var(--danger)";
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
  const [apps, setApps] = useState<InfluencerApp[]>([]);
  const [selected, setSelected] = useState<InfluencerApp | null>(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const token = await api.auth.getDemoToken();
        const merchantId = api.auth.getMerchantIdFromToken(token) || DEMO_MERCHANT_ID;
        const data = await api.ghostcrowd.getApplications(merchantId, token);
        // Sort descending by created_at so newest are top
        setApps(data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      } catch (err) {
        console.error("Failed to load ghostcrowd apps", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filtered = apps.filter(a => filter === "all" || a.status === filter);

  const handleDecision = async (id: string, status: string) => {
    try {
      const token = await api.auth.getDemoToken();
      await api.ghostcrowd.decide(id, status, token);
      setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      setSelected(null);
    } catch (err) {
      console.error("Failed decision", err);
      alert("Failed to update status");
    }
  };

  const getMetrics = (app: InfluencerApp) => {
    const report = app.audit_report as any || {};
    return {
      followers: report.follower_count || 0,
      engagement: (report.engagement_rate || 0) * 100,
      ghost: report.ghost_score || 0,
      fake: (report.fake_follower_pct || 0) * 100,
      patterns: report.suspicious_patterns || [],
      geo: report.audience_geo || {}
    };
  };

  return (
    <div className={styles.gcPage}>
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

        <div className={styles.filterTabs}>
          {[
            { key: "all", label: "All", count: apps.length },
            { key: "pending", label: "Pending", count: apps.filter(a => a.status === "pending").length },
            { key: "approved", label: "Approved", count: apps.filter(a => a.status === "approved").length },
            { key: "rejected", label: "Rejected", count: apps.filter(a => a.status === "rejected").length },
          ].map(f => (
            <button key={f.key} className={`${styles.filterTab} ${filter === f.key ? styles.filterActive : ""}`} onClick={() => setFilter(f.key)}>
              {f.label} <span className={styles.filterCount}>{loading ? "-" : f.count}</span>
            </button>
          ))}
        </div>

        <div className={styles.appList}>
          {loading ? (
            <div style={{ padding: "2rem", color: "var(--text-muted)" }}>Loading applications from Supabase...</div>
          ) : filtered.length === 0 ? (
             <div style={{ padding: "2rem", color: "var(--text-muted)" }}>No applications found. You can submit one via the REST API or consumer app!</div>
          ) : filtered.map(app => {
            const metrics = getMetrics(app);
            return (
              <div key={app.id} className={styles.appCard} onClick={() => setSelected(app)}>
                <div className={styles.appInfo}>
                  <div className={styles.appAvatar}>{app.name[0]}</div>
                  <div>
                    <span className={styles.appName}>{app.name}</span>
                    <span className={styles.appHandle}>{app.instagram_handle}</span>
                  </div>
                </div>
                <div className={styles.appMetrics}>
                  <div className={styles.metric}>
                    <span className={styles.metricVal}>{(metrics.followers / 1000).toFixed(1)}K</span>
                    <span className={styles.metricLabel}>Followers</span>
                  </div>
                  <div className={styles.metric}>
                    <span className={styles.metricVal}>{metrics.engagement.toFixed(1)}%</span>
                    <span className={styles.metricLabel}>Engagement</span>
                  </div>
                  <div className={styles.metric}>
                    <span className={`${styles.metricVal} ${metrics.ghost <= 40 ? styles.scoreGood : metrics.ghost <= 60 ? styles.scoreWarn : styles.scoreBad}`}>
                      {metrics.ghost}
                    </span>
                    <span className={styles.metricLabel}>Ghost Score</span>
                  </div>
                </div>
                <span className={`badge ${app.status === "approved" ? "badge-success" : app.status === "rejected" ? "badge-danger" : "badge-warning"}`}>
                  {app.status}
                </span>
              </div>
            );
          })}
        </div>

        {selected && (() => {
          const metrics = getMetrics(selected);
          return (
            <div className={styles.detailOverlay} onClick={() => setSelected(null)}>
              <div className={styles.detailPanel} onClick={e => e.stopPropagation()}>
                <div className={styles.detailHeader}>
                  <div>
                    <h2>{selected.name}</h2>
                    <span className={styles.appHandle}>{selected.instagram_handle}</span>
                  </div>
                  <button className={styles.closeBtn} onClick={() => setSelected(null)}>✕</button>
                </div>

                <div className={styles.detailScore}>
                  <ScoreRing score={metrics.ghost} />
                  <div>
                    <span className={styles.detailLabel}>Ghost Score</span>
                    <span className={`${styles.recommendation} ${metrics.ghost <= 40 ? styles.recApprove : styles.recReject}`}>
                      {metrics.ghost <= 40 ? "✓ Recommend Approve" : "✗ Recommend Reject"}
                    </span>
                  </div>
                </div>

                <div className={styles.detailGrid}>
                  <div className={styles.detailStat}>
                    <span className={styles.detailStatVal}>{(metrics.followers / 1000).toFixed(1)}K</span>
                    <span>Followers</span>
                  </div>
                  <div className={styles.detailStat}>
                    <span className={styles.detailStatVal}>{metrics.engagement.toFixed(1)}%</span>
                    <span>Engagement</span>
                  </div>
                  <div className={styles.detailStat}>
                    <span className={styles.detailStatVal} style={{ color: "var(--danger)" }}>{metrics.fake.toFixed(1)}%</span>
                    <span>Fake Followers</span>
                  </div>
                </div>

                {Object.keys(metrics.geo).length > 0 && (
                  <div className={styles.detailSection}>
                    <h4>Audience Geography</h4>
                    <div className={styles.geoList}>
                      {Object.entries(metrics.geo).map(([city, pct]) => (
                        <div key={city} className={styles.geoRow}>
                          <span>{city}</span>
                          <div className={styles.geoBar}>
                            <div className={styles.geoFill} style={{ width: `${(pct as number) * 100}%` }} />
                          </div>
                          <span>{((pct as number) * 100).toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {metrics.patterns.length > 0 && (
                  <div className={styles.detailSection}>
                    <h4>⚠️ Suspicious Patterns</h4>
                    <ul className={styles.patternList}>
                      {metrics.patterns.map((p: string, i: number) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                )}

                {selected.status === "pending" && (
                  <div className={styles.detailActions}>
                    <button className="btn btn-primary" onClick={() => handleDecision(selected.id, "approved")}>✓ Approve</button>
                    <button className="btn btn-danger" onClick={() => handleDecision(selected.id, "rejected")}>✗ Reject</button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </main>
    </div>
  );
}
