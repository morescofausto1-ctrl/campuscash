import { signInAction, signUpAction } from "@/app/actions";
import { AuthPanel } from "@/components/auth-panel";
import { DashboardShell } from "@/components/dashboard-shell";
import { type DashboardData } from "@/lib/finance";

type Props = {
  configured: boolean;
  isAuthenticated: boolean;
  userEmail: string | null;
  data: DashboardData;
  message?: string;
};

export function HomeGate({
  configured,
  isAuthenticated,
  userEmail,
  data,
  message,
}: Props) {
  if (isAuthenticated) {
    return (
      <DashboardShell
        configured={configured}
        initialData={data}
        userEmail={userEmail}
      />
    );
  }

  return (
    <main style={pageStyle}>
      <section style={heroSectionStyle}>
        <div>
          <p style={kickerStyle}>CampusCash</p>
          <h1 style={heroTitleStyle}>A student finance app built for real college life.</h1>
          <p style={brandLineStyle}>Budget smarter with CampusCash.</p>
          <p style={bodyStyle}>
            CampusCash helps you track spending, manage recurring bills, and plan for expensive
            semester months without losing sight of your savings goals.
          </p>
          {!configured && (
            <p style={warningStyle}>
              Supabase keys are not configured yet, so the app is still showing local demo mode.
            </p>
          )}
          {message && <p style={messageStyle}>{message}</p>}
        </div>

        <AuthPanel signInAction={signInAction} signUpAction={signUpAction} />
      </section>

      <section style={portfolioGridStyle}>
        <article style={panelStyle}>
          <p style={kickerStyle}>Portfolio Story</p>
          <h2 style={{ marginTop: 0 }}>Why this stands out</h2>
          <p style={bodyStyle}>
            CampusCash is designed around student financial behavior, not generic adult budgeting.
            That makes the product easier to explain and more memorable in interviews.
          </p>
        </article>
        <article style={panelStyle}>
          <p style={kickerStyle}>Technical Depth</p>
          <h2 style={{ marginTop: 0 }}>Prototype to platform</h2>
          <p style={bodyStyle}>
            The app now has a real auth and persistence path through `Next.js` server actions,
            Supabase session handling, and user-specific relational tables.
          </p>
        </article>
        <article style={panelStyle}>
          <p style={kickerStyle}>Resume Angle</p>
          <h2 style={{ marginTop: 0 }}>Strong bullet points</h2>
          <p style={bodyStyle}>
            This app gives you concrete talking points around product thinking, full-stack planning,
            financial modeling, and user-centered design.
          </p>
        </article>
      </section>
    </main>
  );
}

const pageStyle: React.CSSProperties = {
  width: "min(1180px, calc(100% - 2rem))",
  margin: "0 auto",
  padding: "2rem 0 4rem",
};

const heroSectionStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1.4fr 1fr",
  gap: "1.5rem",
  marginBottom: "1.5rem",
};

const portfolioGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "1.5rem",
};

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

const heroTitleStyle: React.CSSProperties = {
  fontSize: "clamp(2.8rem, 7vw, 5.2rem)",
  lineHeight: 0.98,
  margin: 0,
  maxWidth: "11ch",
};

const brandLineStyle: React.CSSProperties = {
  fontSize: "1.25rem",
  fontWeight: 700,
  color: "var(--accent)",
  margin: "1rem 0 0.75rem",
};

const bodyStyle: React.CSSProperties = {
  color: "var(--muted)",
  lineHeight: 1.6,
};

const warningStyle: React.CSSProperties = {
  color: "var(--warning)",
  fontWeight: 700,
};

const messageStyle: React.CSSProperties = {
  color: "var(--accent)",
  fontWeight: 700,
};
