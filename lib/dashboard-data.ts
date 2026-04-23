import { type DashboardData } from "@/lib/finance";
import { sampleDashboard } from "@/lib/sample-data";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type DashboardState = {
  configured: boolean;
  isAuthenticated: boolean;
  userEmail: string | null;
  data: DashboardData;
};

type ProfileRow = {
  id: string;
  monthly_income: number | string | null;
  goal_name: string | null;
  goal_target: number | string | null;
};

type CategoryRow = {
  id: string;
  name: string;
  budgeted: number | string;
};

type RecurringRow = {
  id: string;
  label: string;
  category: string;
  amount: number | string;
};

type TransactionRow = {
  id: string;
  label: string;
  category: string;
  amount: number | string;
};

type SemesterRow = {
  tuition: number | string | null;
  books: number | string | null;
  move_in: number | string | null;
  income_change: number | string | null;
};

export async function getDashboardState(): Promise<DashboardState> {
  if (!hasSupabaseEnv()) {
    return {
      configured: false,
      isAuthenticated: false,
      userEmail: null,
      data: sampleDashboard,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      isAuthenticated: false,
      userEmail: null,
      data: sampleDashboard,
    };
  }

  const [profileResult, categoriesResult, recurringResult, transactionsResult, semesterResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, monthly_income, goal_name, goal_target")
        .eq("id", user.id)
        .maybeSingle<ProfileRow>(),
      supabase
        .from("categories")
        .select("id, name, budgeted")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .returns<CategoryRow[]>(),
      supabase
        .from("recurring_expenses")
        .select("id, label, category, amount")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .returns<RecurringRow[]>(),
      supabase
        .from("transactions")
        .select("id, label, category, amount")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .returns<TransactionRow[]>(),
      supabase
        .from("semester_plans")
        .select("tuition, books, move_in, income_change")
        .eq("user_id", user.id)
        .maybeSingle<SemesterRow>(),
    ]);

  const profile = profileResult.data;
  const categories =
    categoriesResult.data?.length
      ? categoriesResult.data.map((category) => ({
          id: category.id,
          name: category.name,
          budgeted: Number(category.budgeted ?? 0),
        }))
      : sampleDashboard.categories;
  const recurringExpenses =
    recurringResult.data?.map((expense) => ({
      id: expense.id,
      label: expense.label,
      category: expense.category,
      amount: Number(expense.amount ?? 0),
    })) ?? [];
  const transactions =
    transactionsResult.data?.map((transaction) => ({
      id: transaction.id,
      label: transaction.label,
      category: transaction.category,
      amount: Number(transaction.amount ?? 0),
    })) ?? [];
  const semester = semesterResult.data;

  return {
    configured: true,
    isAuthenticated: true,
    userEmail: user.email ?? null,
    data: {
      income: Number(profile?.monthly_income ?? sampleDashboard.income),
      goalName: profile?.goal_name ?? sampleDashboard.goalName,
      goalTarget: Number(profile?.goal_target ?? sampleDashboard.goalTarget),
      categories,
      recurringExpenses,
      transactions,
      semesterPlan: {
        tuition: Number(semester?.tuition ?? sampleDashboard.semesterPlan.tuition),
        books: Number(semester?.books ?? sampleDashboard.semesterPlan.books),
        moveIn: Number(semester?.move_in ?? sampleDashboard.semesterPlan.moveIn),
        incomeChange: Number(
          semester?.income_change ?? sampleDashboard.semesterPlan.incomeChange
        ),
      },
    },
  };
}
