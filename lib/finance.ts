export type BudgetCategory = {
  id: string;
  name: string;
  budgeted: number;
};

export type Transaction = {
  id: string;
  label: string;
  category: string;
  amount: number;
};

export type RecurringExpense = {
  id: string;
  label: string;
  category: string;
  amount: number;
};

export type SemesterPlan = {
  tuition: number;
  books: number;
  moveIn: number;
  incomeChange: number;
};

export type DashboardData = {
  income: number;
  goalName: string;
  goalTarget: number;
  semesterPlan: SemesterPlan;
  recurringExpenses: RecurringExpense[];
  categories: BudgetCategory[];
  transactions: Transaction[];
};

export function getTotals(data: DashboardData) {
  const totalBudget = data.categories.reduce((sum, category) => sum + category.budgeted, 0);
  const recurringTotal = data.recurringExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const transactionTotal = data.transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalSpent = recurringTotal + transactionTotal;
  const remainingBudget = data.income - totalSpent;
  const savedAmount = Math.max(remainingBudget, 0);
  const goalProgress = data.goalTarget > 0 ? Math.min(savedAmount / data.goalTarget, 1) : 0;

  const spentByCategory = [...data.transactions, ...data.recurringExpenses].reduce<Record<string, number>>(
    (accumulator, item) => {
      accumulator[item.category] = (accumulator[item.category] ?? 0) + item.amount;
      return accumulator;
    },
    {}
  );

  return {
    totalBudget,
    recurringTotal,
    transactionTotal,
    totalSpent,
    remainingBudget,
    savedAmount,
    goalProgress,
    spentByCategory,
  };
}

export function calculateSemesterProjection(data: DashboardData) {
  const totals = getTotals(data);
  const semesterCosts =
    data.semesterPlan.tuition + data.semesterPlan.books + data.semesterPlan.moveIn;
  const adjustedIncome = data.income + data.semesterPlan.incomeChange;
  const semesterMonthRemaining = adjustedIncome - totals.totalSpent - semesterCosts;
  const bufferNeeded = Math.max(0, semesterCosts - Math.max(data.semesterPlan.incomeChange, 0));

  return {
    normalMonthRemaining: totals.remainingBudget,
    semesterMonthRemaining,
    bufferNeeded,
  };
}

export function calculateHealthScore(data: DashboardData) {
  const totals = getTotals(data);
  const overBudgetCount = data.categories.filter(
    (category) => (totals.spentByCategory[category.name] ?? 0) > category.budgeted
  ).length;
  const savingsRatio =
    data.goalTarget > 0 ? Math.min(totals.savedAmount / data.goalTarget, 1) : 0.5;
  const spendingRatio = data.income > 0 ? totals.totalSpent / data.income : 1;
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          Math.max(spendingRatio - 0.85, 0) * 55 -
          overBudgetCount * 8 +
          savingsRatio * 24
      )
    )
  );

  let summary = "Healthy momentum. Your plan has room for goals and surprises.";
  if (score < 80) {
    summary = "Pretty solid, but one or two categories need attention to stay resilient.";
  }
  if (score < 60) {
    summary = "Your budget is under pressure. Tighten flexible spending before heavy semester costs hit.";
  }
  if (score < 40) {
    summary = "High stress month ahead. You need a buffer or lower spending to avoid a cash crunch.";
  }

  return { score, summary };
}

export function usd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
