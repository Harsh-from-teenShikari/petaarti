"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { routes } from "../lib/routes";
import styles from "./page.module.css";

const ArrowRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const features = [
  {
    icon: "🛡️", title: "Auto-Dietary Guardian", tag: "Safety",
    description: "Persistent allergy profiles with smart menu filtering. Automatic KOT injection ensures every kitchen ticket carries critical dietary alerts.",
  },
  {
    icon: "✨", title: "AI Mood-to-Food Concierge", tag: "AI-Powered",
    description: "Customers describe their craving in natural language. Our AI cross-references mood, taste tags, and live inventory to serve two perfect picks.",
  },
  {
    icon: "📈", title: "Dynamic Context Menus", tag: "Revenue",
    description: "Inventory-aware promotions. Weather and time-of-day triggers automatically resurface high-margin items when context demands it.",
  },
  {
    icon: "👻", title: "GhostCrowd", tag: "Protection",
    description: "Vet every influencer collaboration. Automated engagement audits and geographic audience analysis protect your inventory from fake reach.",
  },
  {
    icon: "🔔", title: "No-App Table Calling", tag: "Operations",
    description: "QR-powered quick actions — Call Waiter, Water, Bill. Requests route directly to staff devices with instant UPI checkout at the table.",
  },
];

const metrics = [
  { value: "40%", label: "Upsell Increase", sub: "via contextual menus" },
  { value: "0", label: "Allergy Incidents", sub: "with auto-KOT guards" },
  { value: "2min", label: "Table Response", sub: "average wait time" },
  { value: "87%", label: "Fake Influencers", sub: "caught by GhostCrowd" },
];

const plans = [
  {
    name: "Starter", price: "₹999", period: "/month", highlighted: false,
    desc: "Perfect for single-outlet cafes getting started",
    features: ["Auto-Dietary Guardian", "Smart Menu Filtering", "Basic Table Calling", "Up to 50 menu items", "Email support"],
    cta: "Start Free Trial",
  },
  {
    name: "Pro", price: "₹2,499", period: "/month", highlighted: true,
    desc: "For growing cafes that want the full AI advantage",
    features: ["Everything in Starter", "AI Mood-to-Food Concierge", "Dynamic Context Menus", "GhostCrowd (10 audits/mo)", "UPI Table Checkout", "WhatsApp Notifications"],
    cta: "Get Started",
  },
  {
    name: "Enterprise", price: "Custom", period: "", highlighted: false,
    desc: "Multi-outlet chains with custom integration needs",
    features: ["Everything in Pro", "Unlimited GhostCrowd", "Multi-outlet dashboard", "Custom n8n workflows", "Dedicated account manager", "API access"],
    cta: "Contact Sales",
  },
];

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsVisible(true));
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className={styles.page}>
      {/* Nav */}
      <nav className={`${styles.nav} ${scrollY > 50 ? styles.navScrolled : ""}`} id="main-navigation">
        <div className={`container ${styles.navInner}`}>
          <Link href={routes.home} className={styles.logo} id="logo-link">
            <span className={styles.logoMark}>P</span>
            <span className={styles.logoText}>petaarti</span>
          </Link>
          <div className={styles.navLinks}>
            <a href="#features" className={styles.navLink}>Features</a>
            <a href="#how-it-works" className={styles.navLink}>How it Works</a>
            <a href="#pricing" className={styles.navLink}>Pricing</a>
          </div>
          <div className={styles.navActions}>
            <Link href={routes.login} className="btn btn-ghost" id="nav-login-btn">Log In</Link>
            <Link href={routes.register} className="btn btn-primary" id="nav-cta-btn">Get Started <ArrowRightIcon /></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className={styles.hero} id="hero-section">
        <div className={styles.heroGlow} />
        <div className={styles.heroGrid} />
        <div className={`container ${styles.heroContent} ${isVisible ? styles.heroVisible : ""}`}>
          <div className={styles.heroBadge}>
            <span className="glow-dot glow-dot-success" />
            Built for Petpooja-powered cafes
          </div>
          <h1 className={styles.heroTitle}>
            Your menu is <span className="text-gradient">intelligent</span><br />now.
          </h1>
          <p className={styles.heroSubtitle}>
            Layer-two AI that sits on top of your Petpooja POS. Auto-guard allergies, upsell with context, vet influencers, and let customers call the waiter from their phone.
          </p>
          <div className={styles.heroCtas}>
            <Link href={routes.register} className="btn btn-primary btn-lg" id="hero-cta-primary">
              Start 14-Day Free Trial <ArrowRightIcon />
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg" id="hero-cta-secondary">See All Features</a>
          </div>
          <div className={styles.heroTrust}>
            <span>Bring Your Own Key</span>
            <span className={styles.trustDot} />
            <span>No POS replacement</span>
            <span className={styles.trustDot} />
            <span>Setup in 10 minutes</span>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className={`container ${styles.heroPreview}`}>
          <div className={styles.previewWindow}>
            <div className={styles.previewBar}>
              <div className={styles.previewDots}><span /><span /><span /></div>
              <span className={styles.previewUrl}>app.petaarti.com/dashboard</span>
            </div>
            <div className={styles.previewContent}>
              <div className={styles.previewSidebar}>
                {["◈ Dashboard", "☰ Menu Manager", "♦ Dietary Guard", "✦ AI Concierge", "◎ GhostCrowd", "⚡ Table Calls"].map((item, i) => (
                  <div key={i} className={styles.previewMenuItem} data-active={i === 0 ? "true" : undefined}>{item}</div>
                ))}
              </div>
              <div className={styles.previewMain}>
                <div className={styles.previewStats}>
                  {[
                    { v: "₹48,290", l: "Today's Revenue", c: "+12.4%" },
                    { v: "156", l: "Orders Served", c: "+8.2%" },
                    { v: "23", l: "AI Upsells", c: "+34%" },
                  ].map((s, i) => (
                    <div key={i} className={styles.statCard}>
                      <span className={styles.statValue}>{s.v}</span>
                      <span className={styles.statLabel}>{s.l}</span>
                      <span className={`${styles.statChange} ${i === 2 ? styles.gold : ""}`}>{s.c}</span>
                    </div>
                  ))}
                </div>
                <div className={styles.previewAlerts}>
                  {[
                    { type: "danger", text: "Allergy alert blocked for Table 7 — Peanut detected" },
                    { type: "success", text: "GhostCrowd flagged @foodie_vibes — 78% fake followers" },
                    { type: "warning", text: "Low stock: Cold Brew — pushing Hot Latte instead" },
                  ].map((a, i) => (
                    <div key={i} className={styles.alertItem}>
                      <span className={styles.alertDot} data-type={a.type} />
                      <span>{a.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className={styles.metricsSection}>
        <div className={`container ${styles.metricsGrid}`}>
          {metrics.map((m, i) => (
            <div key={i} className={styles.metricItem}>
              <span className={styles.metricValue}>{m.value}</span>
              <span className={styles.metricLabel}>{m.label}</span>
              <span className={styles.metricSub}>{m.sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className={styles.features} id="features">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-gold">Core Modules</span>
            <h2>Five tools. One <span className="text-gradient">ecosystem</span>.</h2>
            <p>Each module solves a specific operational pain point — from safety to revenue to staffing.</p>
          </div>
          <div className={styles.featureGrid}>
            {features.map((f, i) => (
              <div key={i} className={`${styles.featureCard} card`} id={`feature-card-${i}`}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <span className="badge badge-gold">{f.tag}</span>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className={styles.howItWorks} id="how-it-works">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-gold">Integration</span>
            <h2>Up and running in <span className="text-gradient">10 minutes</span></h2>
            <p>No POS replacement. No migration headaches. Just plug in your Petpooja API key and go.</p>
          </div>
          <div className={styles.stepsGrid}>
            {[
              { step: "01", title: "Connect Petpooja", desc: "Enter your Petpooja API key in our secure BYOK vault. We never store credentials on our servers." },
              { step: "02", title: "Sync Your Menu", desc: "We pull your full menu, categories, and stock levels. Tag ingredients and mood mappings via our editor." },
              { step: "03", title: "Go Live", desc: "Generate QR codes for each table. Customers scan and experience the full AI-powered menu and service." },
            ].map((s, i) => (
              <div key={i} className={styles.stepCard}>
                <span className={styles.stepNumber}>{s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className={styles.pricing} id="pricing">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="badge badge-gold">Pricing</span>
            <h2>Simple, transparent <span className="text-gradient">pricing</span></h2>
            <p>Start free. Scale when you&apos;re ready. No hidden charges.</p>
          </div>
          <div className={styles.pricingGrid}>
            {plans.map((plan, i) => (
              <div key={i} className={`${styles.pricingCard} ${plan.highlighted ? styles.pricingHighlighted : ""}`} id={`pricing-card-${plan.name.toLowerCase()}`}>
                {plan.highlighted && <span className={styles.popularBadge}>Most Popular</span>}
                <h3 className={styles.planName}>{plan.name}</h3>
                <div className={styles.planPrice}>
                  <span className={styles.priceAmount}>{plan.price}</span>
                  <span className={styles.pricePeriod}>{plan.period}</span>
                </div>
                <p className={styles.planDesc}>{plan.desc}</p>
                <div className="divider" style={{ margin: "20px 0" }} />
                <ul className={styles.planFeatures}>
                  {plan.features.map((feat, j) => (
                    <li key={j}><CheckIcon />{feat}</li>
                  ))}
                </ul>
                <Link href={routes.register} className={`btn ${plan.highlighted ? "btn-primary" : "btn-secondary"} ${styles.planCta}`}>{plan.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaGlow} />
        <div className="container" style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
          <h2>Ready to make your menu <span className="text-gradient">intelligent</span>?</h2>
          <p style={{ maxWidth: 560, margin: "16px auto 32px", color: "var(--text-secondary)" }}>
            Join cafe owners already using petaarti to protect customers, boost revenue, and streamline operations.
          </p>
          <Link href={routes.register} className="btn btn-primary btn-lg" id="final-cta-btn">
            Start Your Free Trial <ArrowRightIcon />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer} id="footer">
        <div className={`container ${styles.footerInner}`}>
          <div className={styles.footerBrand}>
            <Link href={routes.home} className={styles.logo}>
              <span className={styles.logoMark}>P</span>
              <span className={styles.logoText}>petaarti</span>
            </Link>
            <p>AI-powered cafe intelligence,<br />built on Petpooja.</p>
          </div>
          <div className={styles.footerLinks}>
            <div className={styles.footerCol}>
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#how-it-works">Integration</a>
            </div>
            <div className={styles.footerCol}>
              <h4>Merchant</h4>
              <Link href={routes.dashboard}>Dashboard</Link>
              <Link href={routes.ghostcrowd}>GhostCrowd</Link>
              <Link href={routes.register}>Create Account</Link>
            </div>
            <div className={styles.footerCol}>
              <h4>Customer</h4>
              <Link href={routes.menu()}>Demo Menu</Link>
              <Link href={routes.table()}>Table Service</Link>
              <Link href={routes.login}>Merchant Login</Link>
            </div>
          </div>
        </div>
        <div className={`container ${styles.footerBottom}`}>
          <span>© 2026 petaarti. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
