"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { AdminRole } from "../lib/db";
import {
  ArrowRightIcon,
  AwardIcon,
  EyeIcon,
  MailIcon,
  ShieldLockIcon,
  UsersIcon,
} from "./Icons";

export default function AdminLoginForm() {
  const router = useRouter();
  const [loginRole, setLoginRole] = useState<AdminRole>("superadmin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function switchRole(nextRole: AdminRole) {
    setLoginRole(nextRole);
    setUsername("");
    setPassword("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role: loginRole }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setError(data?.error || "Login failed. Please check your credentials.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  }

  const isSuper = loginRole === "superadmin";

  return (
    <section className="admin-login-section">
      <div className="container admin-login-wrap">
        <div className="admin-login-card corner-wave">
          <div className="ui-card-header admin-login-header">
            <span className="admin-lock-badge" aria-hidden="true">
              {isSuper ? (
                <ShieldLockIcon size={24} strokeWidth={2.1} />
              ) : (
                <UsersIcon size={24} strokeWidth={2.1} />
              )}
            </span>
            <div>
              <h2>{isSuper ? "Super Admin Login" : "Trainer Login"}</h2>
              <p>
                {isSuper
                  ? "Owner portal for enquiries, trainers & assignments"
                  : "Sign in with your unique Trainer Code to view assigned students"}
              </p>
            </div>
          </div>

          <div className="login-role-switch" role="tablist" aria-label="Select login role">
            <button
              type="button"
              role="tab"
              aria-selected={isSuper}
              className={isSuper ? "login-role-tab active" : "login-role-tab"}
              onClick={() => switchRole("superadmin")}
            >
              <ShieldLockIcon size={16} />
              <span>Super Admin (Owner)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isSuper}
              className={!isSuper ? "login-role-tab active" : "login-role-tab"}
              onClick={() => switchRole("trainer")}
            >
              <AwardIcon size={16} />
              <span>Trainer</span>
            </button>
          </div>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="admin-field-group">
              <label htmlFor="admin-username">
                {isSuper ? "Super Admin Email" : "Unique Trainer Code"}
              </label>
              <div className="input-field">
                <span className="input-field-icon">
                  {isSuper ? <MailIcon size={18} /> : <AwardIcon size={18} />}
                </span>
                <input
                  id="admin-username"
                  name="username"
                  type={isSuper ? "email" : "text"}
                  autoComplete="username"
                  placeholder={isSuper ? "bytethebasics@gmail.com" : "e.g. BTB-TRN-101"}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
              </div>
            </div>

            <div className="admin-field-group">
              <label htmlFor="admin-password">Password</label>
              <div className="input-field">
                <span className="input-field-icon">
                  <ShieldLockIcon size={18} strokeWidth={2} />
                </span>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  style={{ paddingRight: 46 }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <EyeIcon size={18} strokeWidth={2} />
                </button>
              </div>
            </div>

            {error ? (
              <div className="enquiry-error-box" role="alert">
                <p>{error}</p>
              </div>
            ) : null}

            <button className="whatsapp-button" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>
                    {isSuper ? "Sign in as Super Admin" : "Sign in as Trainer"}
                  </span>
                  <ArrowRightIcon size={17} strokeWidth={2.4} />
                </>
              )}
            </button>

            <p className="admin-login-note">
              {isSuper
                ? "Protected Owner Portal · bytethebasics@gmail.com"
                : "Need your Trainer Code? Ask the Owner (Super Admin) to share it."}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
