"use client";

import { useState } from "react";

type Props = {
  signInAction: (formData: FormData) => void | Promise<void>;
  signUpAction: (formData: FormData) => void | Promise<void>;
};

export function AuthPanel({ signInAction, signUpAction }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");

  const isSignIn = mode === "signin";

  return (
    <section style={panelStyle}>
      <p style={kickerStyle}>Authentication</p>
      <h2 style={{ marginTop: 0 }}>
        {isSignIn ? "Welcome back" : "Create your account"}
      </h2>
      <p style={helperStyle}>
        {isSignIn
          ? "Sign in to open your saved budget dashboard."
          : "Create one account first, then you'll use the same login every time."}
      </p>

      <div style={toggleRowStyle}>
        <button
          type="button"
          onClick={() => setMode("signup")}
          style={mode === "signup" ? activeToggleStyle : toggleStyle}
        >
          Create account
        </button>
        <button
          type="button"
          onClick={() => setMode("signin")}
          style={mode === "signin" ? activeToggleStyle : toggleStyle}
        >
          Sign in
        </button>
      </div>

      <form action={isSignIn ? signInAction : signUpAction} style={authFormStyle}>
        <input
          name="email"
          type="email"
          placeholder={isSignIn ? "Email" : "School or personal email"}
          required
        />
        <input
          name="password"
          type="password"
          placeholder={isSignIn ? "Password" : "Create a password"}
          required
        />
        <button type="submit">{isSignIn ? "Sign in" : "Create account"}</button>
      </form>

      <p style={footerStyle}>
        {isSignIn ? "Need an account?" : "Already made one?"}{" "}
        <button
          type="button"
          onClick={() => setMode(isSignIn ? "signup" : "signin")}
          style={linkButtonStyle}
        >
          {isSignIn ? "Create one here" : "Sign in instead"}
        </button>
      </p>
    </section>
  );
}

const panelStyle: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid rgba(255,255,255,0.5)",
  borderRadius: "28px",
  boxShadow: "var(--shadow)",
  padding: "1.4rem",
};

const kickerStyle: React.CSSProperties = {
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  color: "var(--accent)",
  fontWeight: 700,
  fontSize: "0.78rem",
  margin: "0 0 0.65rem",
};

const helperStyle: React.CSSProperties = {
  color: "var(--muted)",
  lineHeight: 1.6,
  marginTop: 0,
};

const toggleRowStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "0.75rem",
  marginBottom: "1rem",
};

const toggleStyle: React.CSSProperties = {
  borderRadius: "999px",
  padding: "0.75rem 1rem",
  border: "1px solid var(--line)",
  background: "rgba(255,255,255,0.55)",
  color: "var(--text)",
  fontWeight: 700,
  cursor: "pointer",
};

const activeToggleStyle: React.CSSProperties = {
  ...toggleStyle,
  background: "linear-gradient(135deg, #0f766e, #155e75)",
  color: "white",
  border: "0",
};

const authFormStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.9rem",
  marginBottom: "0.75rem",
};

const footerStyle: React.CSSProperties = {
  color: "var(--muted)",
  marginBottom: 0,
};

const linkButtonStyle: React.CSSProperties = {
  border: 0,
  background: "transparent",
  color: "var(--accent)",
  padding: 0,
  fontWeight: 700,
  cursor: "pointer",
};
