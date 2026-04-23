import {
  addCategoryAction,
  addRecurringExpenseAction,
  addTransactionAction,
  deleteRecurringExpenseAction,
  signOutAction,
  updateProfileAction,
  updateSemesterPlanAction,
} from "@/app/actions";
import {
  type DashboardData,
  calculateHealthScore,
  calculateSemesterProjection,
  getTotals,
  usd,
} from "@/lib/finance";

type Props = {
  configured: boolean;
  initialData: DashboardData;
  userEmail: string | null;
};

export function DashboardShell({ configured, initialData, userEmail }: Props) {
  const data = initialData;
  const totals = getTotals(data);
  const health = calculateHealthScore(data);
  const semester = calculateSemesterProjection(data);
  const chartEntries = data.categories
    .map((category) => ({
      name: category.name,
      value: totals.spentByCategory[category.name] ?? 0,
    }))
    .filter((entry) => entry.value > 0)
    .sort((left, right) => right.value - left.value);
  const maxChartValue = Math.max(...chartEntries.map((entry) => entry.value), 1);
  const savingsPercent = Math.round(totals.goalProgress * 100);
  const oneTimeTotal = totals.transactionTotal;
  const recurringShare = totals.totalSpent > 0 ? (totals.recurringTotal / totals.totalSpent) * 100 : 0;
  const oneTimeShare = totals.totalSpent > 0 ? (oneTimeTotal / totals.totalSpent) * 100 : 0;

  return (
    <main
      className="dashboard-shell"
      style={{
        width: "min(1180px, calc(100% - 2rem))",
        margin: "0 auto",
        padding: "2rem 0 4rem",
      }}
    >
      <section
        className="dashboard-hero-grid"
        style={{
          display: "grid",
          gap: "1.5rem",
          gridTemplateColumns: "1.4fr 1fr",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p style={kickerStyle}>CampusCash</p>
          <h1 className="dashboard-hero-title" style={heroTitleStyle}>
            Your college budget, organized in one place.
          </h1>
          <p style={brandLineStyle}>CampusCash keeps spending, savings, and semester planning together.</p>
          <p style={heroTextStyle}>
            CampusCash helps students track spending, protect savings goals, and
            spot budget risks before they wreck the semester.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <StatCard label="Monthly income" value={usd(data.income)} />
            <StatCard label="Left to spend" value={usd(totals.remainingBudget)} />
            <StatCard label="Finance score" value={`${health.score}/100`} />
          </div>
        </div>

        <Panel kicker="Account" title={configured ? "Dashboard owner" : "Setup status"}>
          {configured ? (
            <>
              <p style={mutedStyle}>
                Signed in as <strong>{userEmail}</strong>
              </p>
              <form action={signOutAction}>
                <button type="submit">Sign out</button>
              </form>
            </>
          ) : (
            <p style={mutedStyle}>
              Add Supabase keys to `.env.local` to unlock auth and multi-user data.
            </p>
          )}
        </Panel>
      </section>

      <section
        className="dashboard-main-grid"
        style={{
          display: "grid",
          gap: "1.5rem",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        }}
      >
        <Panel kicker="Overview" title="This Month">
          <MetricRow label="Total budget" value={usd(totals.totalBudget)} />
          <MetricRow label="Total spent" value={usd(totals.totalSpent)} />
          <MetricRow label="Recurring total" value={usd(totals.recurringTotal)} />
          <MetricRow label="Goal progress" value={`${Math.round(totals.goalProgress * 100)}%`} />
        </Panel>

        <Panel kicker="Profile" title="Monthly plan">
          <form action={updateProfileAction} style={formGridStyle}>
            <label style={labelStyle}>
              Monthly income
              <input name="income" type="number" min="0" step="50" defaultValue={data.income} />
            </label>
            <label style={labelStyle}>
              Savings goal name
              <input name="goalName" defaultValue={data.goalName} />
            </label>
            <label style={labelStyle}>
              Savings target
              <input
                name="goalTarget"
                type="number"
                min="0"
                step="25"
                defaultValue={data.goalTarget}
              />
            </label>
            <button type="submit">Save profile</button>
          </form>
        </Panel>

        <Panel kicker="Financial health" title="Scorecard">
          <div style={{ fontSize: "3rem", fontWeight: 700 }}>{health.score}</div>
          <p style={mutedStyle}>{health.summary}</p>
        </Panel>

        <Panel kicker="Visuals" title="Spending by Category" wide>
          <div style={chartStackStyle}>
            {chartEntries.length > 0 ? (
              chartEntries.map((entry, index) => (
                <div key={entry.name} style={chartRowStyle}>
                  <div style={chartLabelRowStyle}>
                    <span style={mutedStyle}>
                      {index + 1}. {entry.name}
                    </span>
                    <strong>{usd(entry.value)}</strong>
                  </div>
                  <div style={barTrackStyle}>
                    <div
                      style={{
                        ...categoryBarFillStyle,
                        width: `${Math.max((entry.value / maxChartValue) * 100, 8)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p style={mutedStyle}>Add a few transactions to generate category charts.</p>
            )}
          </div>
        </Panel>

        <Panel kicker="Visuals" title="Spending Mix">
          <div style={mixChartShellStyle}>
            <div style={mixRingTrackStyle}>
              <div
                style={{
                  ...mixRingFillStyle,
                  background: `conic-gradient(#0f766e 0deg ${recurringShare * 3.6}deg, #ea580c ${recurringShare * 3.6}deg ${(recurringShare + oneTimeShare) * 3.6}deg, rgba(31,26,23,0.08) ${(recurringShare + oneTimeShare) * 3.6}deg 360deg)`,
                }}
              />
              <div style={mixRingInnerStyle}>
                <strong>{usd(totals.totalSpent)}</strong>
                <span style={mutedStyle}>spent</span>
              </div>
            </div>
            <div style={legendStackStyle}>
              <LegendSwatch label="Recurring" value={usd(totals.recurringTotal)} color="#0f766e" />
              <LegendSwatch label="One-time" value={usd(oneTimeTotal)} color="#ea580c" />
            </div>
          </div>
        </Panel>

        <Panel kicker="Savings" title={data.goalName}>
          <MetricRow label="Saved so far" value={usd(totals.savedAmount)} />
          <MetricRow label="Target" value={usd(data.goalTarget)} />
          <MetricRow
            label="Left to goal"
            value={usd(Math.max(data.goalTarget - totals.savedAmount, 0))}
          />
          <div style={{ marginTop: "1rem" }}>
            <div style={chartLabelRowStyle}>
              <span style={mutedStyle}>Progress</span>
              <strong>{savingsPercent}%</strong>
            </div>
            <div style={barTrackStyle}>
              <div
                style={{
                  ...savingsBarFillStyle,
                  width: `${Math.max(savingsPercent, 4)}%`,
                }}
              />
            </div>
          </div>
        </Panel>

        <Panel kicker="Editable categories" title="Budget Categories" wide>
          <form action={addCategoryAction} className="dashboard-inline-form" style={inlineFormStyle}>
            <input name="name" placeholder="New category" />
            <input name="budgeted" type="number" min="0" step="10" placeholder="Monthly budget" />
            <button type="submit">Add category</button>
          </form>
          <div style={stackStyle}>
            {data.categories.map((category) => {
              const spent = totals.spentByCategory[category.name] ?? 0;
              const width = Math.max(Math.min(spent / Math.max(category.budgeted, 1), 1.15) * 100, 8);

              return (
                <article key={category.id} style={rowStyle}>
                  <div style={tripleGridStyle}>
                    <MetricRow label={category.name} value={usd(category.budgeted)} />
                    <MetricRow label="Spent" value={usd(spent)} />
                    <MetricRow
                      label={spent > category.budgeted ? "Over by" : "Remaining"}
                      value={usd(Math.abs(category.budgeted - spent))}
                    />
                  </div>
                  <div style={barTrackStyle}>
                    <div style={{ ...barFillStyle, width: `${width}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        </Panel>

        <Panel kicker="Monthly bills" title="Recurring Expenses" wide>
          <form action={addRecurringExpenseAction} className="dashboard-four-grid" style={fourGridStyle}>
            <input name="label" placeholder="Gym membership" required />
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="Amount"
              required
            />
            <select name="category" defaultValue={data.categories[0]?.name ?? ""} required>
              {data.categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
            <button type="submit">Add recurring expense</button>
          </form>
          <p style={{ ...mutedStyle, marginTop: "0.75rem" }}>
            Add fixed monthly bills here. You can remove them anytime.
          </p>
          <div style={stackStyle}>
            {data.recurringExpenses.map((expense) => (
              <article key={expense.id} style={rowStyle}>
                <div
                  style={{
                    display: "grid",
                    gap: "1rem",
                    gridTemplateColumns: "minmax(0, 1fr) auto",
                    alignItems: "center",
                  }}
                >
                  <div style={tripleGridStyle}>
                    <MetricRow label={expense.category} value={expense.label} />
                    <MetricRow label="Monthly amount" value={usd(expense.amount)} />
                    <MetricRow label="Impact" value="Counts automatically" />
                  </div>
                  <form action={deleteRecurringExpenseAction}>
                    <input type="hidden" name="expenseId" value={expense.id} />
                    <button type="submit" className="button-secondary">
                      Remove
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <Panel kicker="Scenario planning" title="Semester Stress Test" wide>
          <form action={updateSemesterPlanAction} className="dashboard-four-grid" style={fourGridStyle}>
            <input
              name="tuition"
              type="number"
              min="0"
              step="50"
              placeholder="Tuition"
              defaultValue={data.semesterPlan.tuition}
            />
            <input
              name="books"
              type="number"
              min="0"
              step="25"
              placeholder="Books"
              defaultValue={data.semesterPlan.books}
            />
            <input
              name="moveIn"
              type="number"
              min="0"
              step="25"
              placeholder="Move-in"
              defaultValue={data.semesterPlan.moveIn}
            />
            <input
              name="incomeChange"
              type="number"
              step="25"
              placeholder="Income change"
              defaultValue={data.semesterPlan.incomeChange}
            />
            <button type="submit">Save semester plan</button>
          </form>
          <div className="dashboard-triple-grid" style={tripleGridStyle}>
            <MetricRow label="Normal month left" value={usd(semester.normalMonthRemaining)} />
            <MetricRow label="Semester month left" value={usd(semester.semesterMonthRemaining)} />
            <MetricRow label="Recommended buffer" value={usd(Math.max(semester.bufferNeeded, Math.abs(Math.min(semester.semesterMonthRemaining, 0))))} />
          </div>
        </Panel>

        <Panel kicker="Recent activity" title="Transactions" wide>
          <form action={addTransactionAction} className="dashboard-four-grid" style={fourGridStyle}>
            <input name="label" placeholder="Groceries at Trader Joe's" />
            <input name="amount" type="number" min="0" step="0.01" placeholder="Amount" />
            <select name="category" defaultValue={data.categories[0]?.name ?? ""}>
              {data.categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
            <button type="submit">Add transaction</button>
          </form>
          <div style={stackStyle}>
            {[...data.transactions].reverse().map((transaction) => (
              <article key={transaction.id} style={rowStyle}>
                <div style={tripleGridStyle}>
                  <MetricRow label={transaction.category} value={transaction.label} />
                  <MetricRow label="Amount" value={usd(transaction.amount)} />
                  <MetricRow
                    label="Budget impact"
                    value={`${Math.round((transaction.amount / Math.max(data.income, 1)) * 100)}% of income`}
                  />
                </div>
              </article>
            ))}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Panel({
  kicker,
  title,
  wide = false,
  children,
}: {
  kicker: string;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        background: "var(--surface)",
        border: "1px solid rgba(255,255,255,0.5)",
        borderRadius: "28px",
        boxShadow: "var(--shadow)",
        padding: "1.4rem",
        gridColumn: wide ? "span 2" : undefined,
      }}
    >
      <p style={kickerStyle}>{kicker}</p>
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      {children}
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        minWidth: 180,
        padding: "1rem 1.2rem",
        borderRadius: 20,
        background: "rgba(255,250,243,0.72)",
        border: "1px solid var(--line)",
      }}
    >
      <span style={{ display: "block", color: "var(--muted)", marginBottom: "0.35rem" }}>
        {label}
      </span>
      <strong style={{ fontSize: "1.6rem" }}>{value}</strong>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span style={{ display: "block", color: "var(--muted)", marginBottom: "0.35rem" }}>
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}

function LegendSwatch({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div style={legendRowStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "999px",
            background: color,
            display: "inline-block",
          }}
        />
        <span style={mutedStyle}>{label}</span>
      </div>
      <strong>{value}</strong>
    </div>
  );
}

const heroTitleStyle: React.CSSProperties = {
  fontSize: "clamp(3rem, 8vw, 5.8rem)",
  lineHeight: 0.96,
  margin: 0,
  maxWidth: "9ch",
};

const heroTextStyle: React.CSSProperties = {
  maxWidth: "52ch",
  fontSize: "1.1rem",
  lineHeight: 1.5,
  color: "var(--muted)",
};

const brandLineStyle: React.CSSProperties = {
  fontSize: "1.15rem",
  fontWeight: 700,
  color: "var(--accent)",
  margin: "1rem 0 0.5rem",
};

const kickerStyle: React.CSSProperties = {
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  color: "var(--accent)",
  fontWeight: 700,
  fontSize: "0.78rem",
  margin: "0 0 0.65rem",
};

const formGridStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.9rem",
};

const inlineFormStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "0.9rem",
  marginBottom: "1rem",
};

const fourGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: "0.9rem",
  marginBottom: "1rem",
};

const tripleGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "0.7rem",
};

const stackStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.85rem",
};

const chartStackStyle: React.CSSProperties = {
  display: "grid",
  gap: "1rem",
};

const chartRowStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.45rem",
};

const chartLabelRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "1rem",
  alignItems: "center",
};

const mixChartShellStyle: React.CSSProperties = {
  display: "grid",
  gap: "1.25rem",
  justifyItems: "center",
};

const mixRingTrackStyle: React.CSSProperties = {
  width: 190,
  height: 190,
  display: "grid",
  placeItems: "center",
  position: "relative",
};

const mixRingFillStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: "999px",
};

const mixRingInnerStyle: React.CSSProperties = {
  width: 128,
  height: 128,
  borderRadius: "999px",
  display: "grid",
  placeItems: "center",
  background: "var(--surface-strong)",
  border: "1px solid var(--line)",
  textAlign: "center",
  zIndex: 1,
};

const legendStackStyle: React.CSSProperties = {
  width: "100%",
  display: "grid",
  gap: "0.75rem",
};

const legendRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "1rem",
  alignItems: "center",
  padding: "0.9rem 1rem",
  borderRadius: "18px",
  background: "rgba(255, 255, 255, 0.62)",
  border: "1px solid var(--line)",
};

const mutedStyle: React.CSSProperties = {
  color: "var(--muted)",
  lineHeight: 1.6,
};

const labelStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.35rem",
  fontWeight: 600,
};

const rowStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.7rem",
  padding: "1rem",
  borderRadius: "18px",
  background: "rgba(255, 255, 255, 0.62)",
  border: "1px solid var(--line)",
};

const barTrackStyle: React.CSSProperties = {
  overflow: "hidden",
  height: "14px",
  borderRadius: "999px",
  background: "rgba(31, 26, 23, 0.08)",
};

const barFillStyle: React.CSSProperties = {
  height: "100%",
  borderRadius: "999px",
  background: "linear-gradient(90deg, #0f766e, #67e8f9)",
};

const categoryBarFillStyle: React.CSSProperties = {
  ...barFillStyle,
  background: "linear-gradient(90deg, #155e75, #22c55e)",
};

const savingsBarFillStyle: React.CSSProperties = {
  ...barFillStyle,
  background: "linear-gradient(90deg, #0f766e, #34d399)",
};
