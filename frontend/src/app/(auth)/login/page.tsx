"use client";

import { useState } from "react";
import styles from "../auth.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    // TODO: Connect to API
    setTimeout(() => {
      setLoading(false);
      window.location.href = "/dashboard";
    }, 1000);
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authGlow} />
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <a href="/" className={styles.logo}>
            <span className={styles.logoMark}>P</span>
            <span className={styles.logoText}>petaarti</span>
          </a>
          <h1>Welcome back</h1>
          <p>Sign in to your merchant dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.authForm}>
          {error && <div className={styles.errorMsg}>{error}</div>}

          <div className={styles.field}>
            <label className="input-label" htmlFor="login-email">Email</label>
            <input className="input" id="login-email" type="email" placeholder="you@cafe.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>

          <div className={styles.field}>
            <label className="input-label" htmlFor="login-password">Password</label>
            <input className="input" id="login-password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading} id="login-submit">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className={styles.authFooter}>
          <span>Don&apos;t have an account?</span>
          <a href="/register">Create one →</a>
        </div>
      </div>
    </div>
  );
}
