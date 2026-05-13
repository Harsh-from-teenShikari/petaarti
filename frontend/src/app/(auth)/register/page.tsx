"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { routes } from "../../../lib/routes";
import styles from "../auth.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    cafe_name: "", owner_name: "", email: "", phone: "", password: "",
    petpooja_api_key: "", petpooja_restaurant_id: "",
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }
    setLoading(true);
    // TODO: Connect to API
    setTimeout(() => {
      setLoading(false);
      router.push(routes.dashboard);
    }, 1500);
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authGlow} />
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <Link href={routes.home} className={styles.logo}>
            <span className={styles.logoMark}>P</span>
            <span className={styles.logoText}>petaarti</span>
          </Link>
          <h1>Get started</h1>
          <p>{step === 1 ? "Create your merchant account" : "Connect your Petpooja account"}</p>
        </div>

        {/* Step Indicator */}
        <div className={styles.steps}>
          <div className={`${styles.step} ${step >= 1 ? styles.stepActive : ""}`}><span>1</span> Account</div>
          <div className={styles.stepLine} />
          <div className={`${styles.step} ${step >= 2 ? styles.stepActive : ""}`}><span>2</span> Petpooja</div>
        </div>

        <form onSubmit={handleSubmit} className={styles.authForm}>
          {step === 1 && (
            <>
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className="input-label" htmlFor="reg-cafe">Cafe Name</label>
                  <input className="input" id="reg-cafe" placeholder="Brew & Bite" value={form.cafe_name} onChange={e => update("cafe_name", e.target.value)} required />
                </div>
                <div className={styles.field}>
                  <label className="input-label" htmlFor="reg-owner">Your Name</label>
                  <input className="input" id="reg-owner" placeholder="Harsh Sharma" value={form.owner_name} onChange={e => update("owner_name", e.target.value)} required />
                </div>
              </div>
              <div className={styles.field}>
                <label className="input-label" htmlFor="reg-email">Email</label>
                <input className="input" id="reg-email" type="email" placeholder="you@cafe.com" value={form.email} onChange={e => update("email", e.target.value)} required />
              </div>
              <div className={styles.field}>
                <label className="input-label" htmlFor="reg-phone">Phone</label>
                <input className="input" id="reg-phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => update("phone", e.target.value)} required />
              </div>
              <div className={styles.field}>
                <label className="input-label" htmlFor="reg-password">Password</label>
                <input className="input" id="reg-password" type="password" placeholder="Min 8 characters" value={form.password} onChange={e => update("password", e.target.value)} required minLength={8} />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className={styles.byokInfo}>
                <div className={styles.byokIcon}>🔐</div>
                <h3>Bring Your Own Key</h3>
                <p>We use your Petpooja API credentials to sync your menu and process orders. Your key is encrypted and never shared.</p>
              </div>
              <div className={styles.field}>
                <label className="input-label" htmlFor="reg-apikey">Petpooja API Key</label>
                <input className="input" id="reg-apikey" type="password" placeholder="pp_live_xxxxxxxx" value={form.petpooja_api_key} onChange={e => update("petpooja_api_key", e.target.value)} required />
              </div>
              <div className={styles.field}>
                <label className="input-label" htmlFor="reg-restid">Restaurant ID</label>
                <input className="input" id="reg-restid" placeholder="REST-12345" value={form.petpooja_restaurant_id} onChange={e => update("petpooja_restaurant_id", e.target.value)} required />
              </div>
            </>
          )}

          <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading} id="register-submit">
            {loading ? "Setting up..." : step === 1 ? "Continue →" : "Connect & Launch 🚀"}
          </button>

          {step === 2 && (
            <button type="button" className={`btn btn-ghost ${styles.submitBtn}`} onClick={() => setStep(1)}>← Back</button>
          )}
        </form>

        <div className={styles.authFooter}>
          <span>Already have an account?</span>
          <Link href={routes.login}>Sign in →</Link>
        </div>
      </div>
    </div>
  );
}
