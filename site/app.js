const state = {
  income: 0,
  goalName: "",
  goalTarget: 0,
  semesterPlan: {
    tuition: 0,
    books: 0,
    moveIn: 0,
    incomeChange: 0,
  },
  recurringExpenses: [],
  categories: [],
  transactions: [],
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const currencyPrecise = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const profileForm = document.querySelector("#profileForm");
const transactionForm = document.querySelector("#transactionForm");
const semesterForm = document.querySelector("#semesterForm");
const categoryForm = document.querySelector("#categoryForm");
const recurringForm = document.querySelector("#recurringForm");

const elements = {
  heroIncome: document.querySelector("#heroIncome"),
  heroRemaining: document.querySelector("#heroRemaining"),
  heroHealthScore: document.querySelector("#heroHealthScore"),
  totalBudget: document.querySelector("#totalBudget"),
  totalSpent: document.querySelector("#totalSpent"),
  remainingBudget: document.querySelector("#remainingBudget"),
  goalProgress: document.querySelector("#goalProgress"),
  goalNameHeading: document.querySelector("#goalNameHeading"),
  goalMeterFill: document.querySelector("#goalMeterFill"),
  goalSaved: document.querySelector("#goalSaved"),
  goalTarget: document.querySelector("#goalTarget"),
  goalInsight: document.querySelector("#goalInsight"),
  healthScore: document.querySelector("#healthScore"),
  healthSummary: document.querySelector("#healthSummary"),
  budgetList: document.querySelector("#budgetList"),
  recurringList: document.querySelector("#recurringList"),
  transactionList: document.querySelector("#transactionList"),
  insightsList: document.querySelector("#insightsList"),
  categoryInput: document.querySelector("#categoryInput"),
  recurringCategoryInput: document.querySelector("#recurringCategoryInput"),
  incomeInput: document.querySelector("#incomeInput"),
  goalNameInput: document.querySelector("#goalNameInput"),
  goalTargetInput: document.querySelector("#goalTargetInput"),
  categoryNameInput: document.querySelector("#categoryNameInput"),
  categoryBudgetInput: document.querySelector("#categoryBudgetInput"),
  recurringLabelInput: document.querySelector("#recurringLabelInput"),
  recurringAmountInput: document.querySelector("#recurringAmountInput"),
  tuitionInput: document.querySelector("#tuitionInput"),
  booksInput: document.querySelector("#booksInput"),
  moveInInput: document.querySelector("#moveInInput"),
  incomeChangeInput: document.querySelector("#incomeChangeInput"),
  normalMonthRemaining: document.querySelector("#normalMonthRemaining"),
  semesterMonthRemaining: document.querySelector("#semesterMonthRemaining"),
  semesterBuffer: document.querySelector("#semesterBuffer"),
  semesterInsight: document.querySelector("#semesterInsight"),
  labelInput: document.querySelector("#labelInput"),
  amountInput: document.querySelector("#amountInput"),
  syncStatus: document.querySelector("#syncStatus"),
  scoreRing: document.querySelector(".score-ring"),
};

function setStatus(message, isError = false) {
  elements.syncStatus.textContent = message;
  elements.syncStatus.classList.toggle("error", isError);
}

function assignState(nextState) {
  state.income = nextState.income;
  state.goalName = nextState.goalName;
  state.goalTarget = nextState.goalTarget;
  state.semesterPlan = nextState.semesterPlan;
  state.recurringExpenses = nextState.recurringExpenses || [];
  state.categories = nextState.categories || [];
  state.transactions = nextState.transactions || [];
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload;
}

function getAllExpenses() {
  return [...state.transactions, ...state.recurringExpenses];
}

function getSpentByCategory() {
  return getAllExpenses().reduce((spent, expense) => {
    spent[expense.category] = (spent[expense.category] || 0) + expense.amount;
    return spent;
  }, {});
}

function getBudgetTotals() {
  const totalBudget = state.categories.reduce((sum, category) => sum + category.budgeted, 0);
  const recurringTotal = state.recurringExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const transactionTotal = state.transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalSpent = recurringTotal + transactionTotal;
  const remainingBudget = state.income - totalSpent;
  const savedAmount = Math.max(remainingBudget, 0);
  const goalProgress = state.goalTarget > 0 ? Math.min(savedAmount / state.goalTarget, 1) : 0;

  return {
    totalBudget,
    recurringTotal,
    transactionTotal,
    totalSpent,
    remainingBudget,
    savedAmount,
    goalProgress,
  };
}

function getSemesterProjection() {
  const totals = getBudgetTotals();
  const semesterCosts =
    state.semesterPlan.tuition +
    state.semesterPlan.books +
    state.semesterPlan.moveIn;
  const adjustedIncome = state.income + state.semesterPlan.incomeChange;
  const semesterMonthRemaining = adjustedIncome - totals.totalSpent - semesterCosts;
  const bufferNeeded = Math.max(0, semesterCosts - Math.max(state.semesterPlan.incomeChange, 0));

  return {
    normalMonthRemaining: totals.remainingBudget,
    semesterMonthRemaining,
    bufferNeeded,
  };
}

function getHealthScore() {
  const totals = getBudgetTotals();
  const spentByCategory = getSpentByCategory();
  const overBudgetCount = state.categories.filter(
    (category) => (spentByCategory[category.name] || 0) > category.budgeted
  ).length;
  const savingsRatio = state.goalTarget > 0 ? Math.min(totals.savedAmount / state.goalTarget, 1) : 0.5;
  const spendingRatio = state.income > 0 ? totals.totalSpent / state.income : 1;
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

function renderCategoryOptions() {
  const options = state.categories
    .map((category) => `<option value="${category.name}">${category.name}</option>`)
    .join("");

  elements.categoryInput.innerHTML = options;
  elements.recurringCategoryInput.innerHTML = options;
}

function renderBudgetRows() {
  const spentByCategory = getSpentByCategory();

  elements.budgetList.innerHTML = state.categories
    .map((category) => {
      const spent = spentByCategory[category.name] || 0;
      const ratio = category.budgeted > 0 ? spent / category.budgeted : 0;
      const barWidth = Math.max(Math.min(ratio, 1.15) * 100, 8);
      const overBudget = spent > category.budgeted;

      return `
        <article class="budget-row ${overBudget ? "over" : ""}">
          <div class="budget-row-header">
            <div>
              <span class="muted">${category.name}</span>
              <strong>${currency.format(category.budgeted)}</strong>
            </div>
            <div>
              <span class="muted">Spent</span>
              <strong>${currencyPrecise.format(spent)}</strong>
            </div>
            <div>
              <span class="muted">${overBudget ? "Over by" : "Remaining"}</span>
              <strong>${currencyPrecise.format(Math.abs(category.budgeted - spent))}</strong>
            </div>
          </div>
          <div class="budget-bar">
            <div class="budget-bar-fill" style="width:${barWidth}%"></div>
          </div>
          <div class="budget-row-actions">
            <button class="ghost-button delete-category" data-id="${category.id}" type="button">
              Remove category
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".delete-category").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await removeCategory(Number(button.dataset.id));
      } catch (error) {
        setStatus(error.message, true);
      }
    });
  });
}

function renderRecurringExpenses() {
  elements.recurringList.innerHTML = state.recurringExpenses.length
    ? state.recurringExpenses
        .map(
          (expense) => `
            <article class="transaction-row">
              <div>
                <span class="muted">${expense.category}</span>
                <strong>${expense.label}</strong>
              </div>
              <div>
                <span class="muted">Monthly amount</span>
                <strong>${currencyPrecise.format(expense.amount)}</strong>
              </div>
              <div class="transaction-actions">
                <span class="muted">Repeats every month</span>
                <strong>Counts automatically</strong>
                <button class="ghost-button delete-recurring" data-id="${expense.id}" type="button">
                  Delete
                </button>
              </div>
            </article>
          `
        )
        .join("")
    : `<article class="empty-state">No recurring expenses yet. Add subscriptions or bills so the dashboard reflects real monthly pressure.</article>`;

  document.querySelectorAll(".delete-recurring").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        await removeRecurringExpense(Number(button.dataset.id));
      } catch (error) {
        setStatus(error.message, true);
      }
    });
  });
}

function renderTransactions() {
  elements.transactionList.innerHTML = state.transactions.length
    ? state.transactions
        .slice()
        .reverse()
        .map(
          (transaction) => `
            <article class="transaction-row">
              <div>
                <span class="muted">${transaction.category}</span>
                <strong>${transaction.label}</strong>
              </div>
              <div>
                <span class="muted">Amount</span>
                <strong>${currencyPrecise.format(transaction.amount)}</strong>
              </div>
              <div class="transaction-actions">
                <span class="muted">Budget impact</span>
                <strong>${Math.round((transaction.amount / Math.max(state.income, 1)) * 100)}% of income</strong>
                <button class="ghost-button delete-transaction" data-id="${transaction.id}" type="button">
                  Delete
                </button>
              </div>
            </article>
          `
        )
        .join("")
    : `<article class="empty-state">No transactions yet. Add your first expense to start building the story of your budget.</article>`;

  document.querySelectorAll(".delete-transaction").forEach((button) => {
    button.addEventListener("click", async () => {
      try {
        setStatus("Removing transaction...");
        const nextState = await requestJson(`/api/transactions/${button.dataset.id}`, {
          method: "DELETE",
        });
        assignState(nextState);
        render();
        setStatus("Transaction removed and saved.");
      } catch (error) {
        setStatus(error.message, true);
      }
    });
  });
}

function buildInsights(totals, spentByCategory) {
  const insights = [];
  const overCategories = state.categories.filter(
    (category) => (spentByCategory[category.name] || 0) > category.budgeted
  );
  const topCategory = [...state.categories]
    .map((category) => ({
      name: category.name,
      spent: spentByCategory[category.name] || 0,
    }))
    .sort((left, right) => right.spent - left.spent)[0];

  if (state.recurringExpenses.length > 0) {
    insights.push({
      type: "note",
      text: `${currencyPrecise.format(totals.recurringTotal)} of your spending is recurring each month. That's great for realistic planning.`,
    });
  }

  if (overCategories.length > 0) {
    insights.push({
      type: "warning",
      text: `${overCategories[0].name} is over budget. Tighten that category before adding new flexible spending this week.`,
    });
  }

  if (topCategory && topCategory.spent > 0) {
    insights.push({
      type: "note",
      text: `${topCategory.name} is your biggest spending category this month at ${currencyPrecise.format(topCategory.spent)}.`,
    });
  }

  if (totals.remainingBudget > 0) {
    insights.push({
      type: "note",
      text: `You still have ${currencyPrecise.format(totals.remainingBudget)} left this month. Redirecting some of that to savings would improve your financial health score fast.`,
    });
  } else {
    insights.push({
      type: "warning",
      text: "You've spent past your monthly income. Try trimming flexible categories like food or fun next week.",
    });
  }

  return insights.slice(0, 3);
}

function renderInsights() {
  const totals = getBudgetTotals();
  const spentByCategory = getSpentByCategory();
  const insights = buildInsights(totals, spentByCategory);

  elements.insightsList.innerHTML = insights
    .map(
      (insight) => `
        <li class="${insight.type === "warning" ? "warning" : ""}">
          ${insight.text}
        </li>
      `
    )
    .join("");
}

function renderSummary() {
  const totals = getBudgetTotals();
  const health = getHealthScore();

  elements.heroIncome.textContent = currency.format(state.income);
  elements.heroRemaining.textContent = currencyPrecise.format(totals.remainingBudget);
  elements.heroHealthScore.textContent = `${health.score}/100`;
  elements.totalBudget.textContent = currency.format(totals.totalBudget);
  elements.totalSpent.textContent = currencyPrecise.format(totals.totalSpent);
  elements.remainingBudget.textContent = currencyPrecise.format(totals.remainingBudget);
  elements.goalProgress.textContent = `${Math.round(totals.goalProgress * 100)}%`;
  elements.goalNameHeading.textContent = state.goalName;
  elements.goalMeterFill.style.width = `${Math.max(totals.goalProgress * 100, 4)}%`;
  elements.goalSaved.textContent = `${currencyPrecise.format(totals.savedAmount)} saved`;
  elements.goalTarget.textContent = `${currency.format(state.goalTarget)} target`;
  elements.goalInsight.textContent =
    totals.goalProgress >= 1
      ? "Goal reached. Time to set your next campus milestone."
      : `${currencyPrecise.format(Math.max(state.goalTarget - totals.savedAmount, 0))} left to hit ${state.goalName.toLowerCase()}.`;
  elements.healthScore.textContent = health.score;
  elements.healthSummary.textContent = health.summary;
  elements.scoreRing.style.setProperty("--score-angle", `${(health.score / 100) * 360}deg`);
}

function renderSemesterPlan() {
  const projection = getSemesterProjection();
  const deficit = Math.abs(Math.min(projection.semesterMonthRemaining, 0));

  elements.normalMonthRemaining.textContent = currencyPrecise.format(projection.normalMonthRemaining);
  elements.semesterMonthRemaining.textContent = currencyPrecise.format(projection.semesterMonthRemaining);
  elements.semesterBuffer.textContent = currencyPrecise.format(
    Math.max(projection.bufferNeeded, deficit)
  );
  elements.semesterInsight.textContent =
    projection.semesterMonthRemaining >= 0
      ? "Even with semester costs, your plan still stays positive. That's strong interview-ready product logic."
      : `A heavy month would put you ${currencyPrecise.format(deficit)} in the red. Build that buffer before tuition and books hit.`;
}

function syncFormValues() {
  elements.incomeInput.value = state.income;
  elements.goalNameInput.value = state.goalName;
  elements.goalTargetInput.value = state.goalTarget;
  elements.tuitionInput.value = state.semesterPlan.tuition;
  elements.booksInput.value = state.semesterPlan.books;
  elements.moveInInput.value = state.semesterPlan.moveIn;
  elements.incomeChangeInput.value = state.semesterPlan.incomeChange;
}

function render() {
  renderCategoryOptions();
  renderBudgetRows();
  renderRecurringExpenses();
  renderTransactions();
  renderSummary();
  renderSemesterPlan();
  renderInsights();
  syncFormValues();
}

async function saveWholeState(nextState, successMessage) {
  const savedState = await requestJson("/api/state", {
    method: "PUT",
    body: JSON.stringify(nextState),
  });
  assignState(savedState);
  render();
  setStatus(successMessage);
}

async function saveProfile() {
  setStatus("Saving profile...");
  await saveWholeState(
    {
      ...state,
      income: Number(elements.incomeInput.value) || state.income,
      goalName: elements.goalNameInput.value.trim() || "Savings goal",
      goalTarget: Number(elements.goalTargetInput.value) || 0,
    },
    "Profile saved."
  );
}

async function saveSemesterPlan() {
  setStatus("Saving semester plan...");
  await saveWholeState(
    {
      ...state,
      semesterPlan: {
        tuition: Number(elements.tuitionInput.value) || 0,
        books: Number(elements.booksInput.value) || 0,
        moveIn: Number(elements.moveInInput.value) || 0,
        incomeChange: Number(elements.incomeChangeInput.value) || 0,
      },
    },
    "Semester plan saved."
  );
}

async function addCategory() {
  const name = elements.categoryNameInput.value.trim();
  const budgeted = Number(elements.categoryBudgetInput.value);

  if (!name || budgeted < 0) {
    setStatus("Enter a category name and a valid budget.", true);
    return;
  }

  if (state.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    setStatus("That category already exists.", true);
    return;
  }

  setStatus("Saving category...");
  await saveWholeState(
    {
      ...state,
      categories: [...state.categories, { id: Date.now(), name, budgeted }],
    },
    "Category saved."
  );
  categoryForm.reset();
}

async function removeCategory(categoryId) {
  const category = state.categories.find((entry) => entry.id === categoryId);

  if (!category) {
    return;
  }

  const isUsed =
    state.transactions.some((transaction) => transaction.category === category.name) ||
    state.recurringExpenses.some((expense) => expense.category === category.name);

  if (isUsed) {
    setStatus("Delete transactions or recurring expenses in that category first.", true);
    return;
  }

  setStatus("Removing category...");
  await saveWholeState(
    {
      ...state,
      categories: state.categories.filter((entry) => entry.id !== categoryId),
    },
    "Category removed."
  );
}

async function addRecurringExpense() {
  const label = elements.recurringLabelInput.value.trim();
  const amount = Number(elements.recurringAmountInput.value);
  const category = elements.recurringCategoryInput.value;

  if (!label || !amount || amount <= 0 || !category) {
    setStatus("Enter a recurring expense, amount, and category.", true);
    return;
  }

  setStatus("Saving recurring expense...");
  await saveWholeState(
    {
      ...state,
      recurringExpenses: [
        ...state.recurringExpenses,
        { id: Date.now(), label, amount, category },
      ],
    },
    "Recurring expense saved."
  );
  recurringForm.reset();
}

async function removeRecurringExpense(expenseId) {
  setStatus("Removing recurring expense...");
  await saveWholeState(
    {
      ...state,
      recurringExpenses: state.recurringExpenses.filter((expense) => expense.id !== expenseId),
    },
    "Recurring expense removed."
  );
}

async function addTransaction() {
  const label = elements.labelInput.value.trim();
  const amount = Number(elements.amountInput.value);
  const category = elements.categoryInput.value;

  if (!label || !amount || amount <= 0) {
    setStatus("Enter a label and a valid amount.", true);
    return;
  }

  setStatus("Saving transaction...");
  const savedState = await requestJson("/api/transactions", {
    method: "POST",
    body: JSON.stringify({ label, amount, category }),
  });
  assignState(savedState);
  transactionForm.reset();
  render();
  setStatus("Transaction saved.");
}

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await saveProfile();
  } catch (error) {
    setStatus(error.message, true);
  }
});

categoryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await addCategory();
  } catch (error) {
    setStatus(error.message, true);
  }
});

recurringForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await addRecurringExpense();
  } catch (error) {
    setStatus(error.message, true);
  }
});

transactionForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await addTransaction();
  } catch (error) {
    setStatus(error.message, true);
  }
});

semesterForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await saveSemesterPlan();
  } catch (error) {
    setStatus(error.message, true);
  }
});

async function initialize() {
  try {
    setStatus("Loading dashboard...");
    const initialState = await requestJson("/api/state");
    assignState(initialState);
    render();
    setStatus("Saved locally on this machine.");
  } catch (error) {
    setStatus(error.message, true);
  }
}

initialize();
