"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sampleDashboard } from "@/lib/sample-data";
import { hasSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return { supabase, user };
}

async function ensureDefaults() {
  const context = await requireUser();

  if (!context) {
    return null;
  }

  const { supabase, user } = context;

  await supabase.from("profiles").upsert({
    id: user.id,
    monthly_income: sampleDashboard.income,
    goal_name: sampleDashboard.goalName,
    goal_target: sampleDashboard.goalTarget,
  });

  await supabase.from("semester_plans").upsert({
    user_id: user.id,
    tuition: sampleDashboard.semesterPlan.tuition,
    books: sampleDashboard.semesterPlan.books,
    move_in: sampleDashboard.semesterPlan.moveIn,
    income_change: sampleDashboard.semesterPlan.incomeChange,
  });

  const { data: existingCategories } = await supabase
    .from("categories")
    .select("id")
    .eq("user_id", user.id)
    .limit(1);

  if (!existingCategories?.length) {
    await supabase.from("categories").insert(
      sampleDashboard.categories.map((category) => ({
        user_id: user.id,
        name: category.name,
        budgeted: category.budgeted,
      }))
    );
  }

  return context;
}

export async function signUpAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    redirect("/?message=Add+Supabase+keys+to+.env.local+first");
  }

  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/?message=Enter+an+email+and+password");
  }

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    redirect(`/?message=${encodeURIComponent(error.message)}`);
  }

  const session = data.session;

  if (!session) {
    redirect("/?message=Check+your+email+to+confirm+your+account+before+signing+in");
  }

  const context = await requireUser();

  if (context) {
    await ensureDefaults();
  }

  revalidatePath("/");
  redirect("/");
}

export async function signInAction(formData: FormData) {
  if (!hasSupabaseEnv()) {
    redirect("/?message=Add+Supabase+keys+to+.env.local+first");
  }

  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/?message=Enter+an+email+and+password");
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (
      error.message.toLowerCase().includes("email not confirmed") ||
      error.message.toLowerCase().includes("email_not_confirmed")
    ) {
      redirect("/?message=Confirm+your+email+first,+then+sign+in");
    }

    redirect(`/?message=${encodeURIComponent(error.message)}`);
  }

  await ensureDefaults();
  revalidatePath("/");
  redirect("/");
}

export async function signOutAction() {
  if (!hasSupabaseEnv()) {
    redirect("/");
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/?message=Signed+out");
}

export async function updateProfileAction(formData: FormData) {
  const context = await ensureDefaults();

  if (!context) {
    redirect("/?message=Sign+in+to+save+changes");
  }

  const { supabase, user } = context;

  await supabase.from("profiles").upsert({
    id: user.id,
    monthly_income: Number(formData.get("income") ?? sampleDashboard.income),
    goal_name: String(formData.get("goalName") ?? sampleDashboard.goalName).trim(),
    goal_target: Number(formData.get("goalTarget") ?? sampleDashboard.goalTarget),
  });

  revalidatePath("/");
}

export async function updateSemesterPlanAction(formData: FormData) {
  const context = await ensureDefaults();

  if (!context) {
    redirect("/?message=Sign+in+to+save+changes");
  }

  const { supabase, user } = context;

  await supabase.from("semester_plans").upsert({
    user_id: user.id,
    tuition: Number(formData.get("tuition") ?? 0),
    books: Number(formData.get("books") ?? 0),
    move_in: Number(formData.get("moveIn") ?? 0),
    income_change: Number(formData.get("incomeChange") ?? 0),
  });

  revalidatePath("/");
}

export async function addCategoryAction(formData: FormData) {
  const context = await ensureDefaults();

  if (!context) {
    redirect("/?message=Sign+in+to+save+changes");
  }

  const { supabase, user } = context;
  const name = String(formData.get("name") ?? "").trim();
  const budgeted = Number(formData.get("budgeted") ?? 0);

  if (!name) {
    revalidatePath("/");
    return;
  }

  await supabase.from("categories").insert({
    user_id: user.id,
    name,
    budgeted,
  });

  revalidatePath("/");
}

export async function addRecurringExpenseAction(formData: FormData) {
  const context = await ensureDefaults();

  if (!context) {
    redirect("/?message=Sign+in+to+save+changes");
  }

  const { supabase, user } = context;
  const label = String(formData.get("label") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);

  if (!label || !category || amount <= 0) {
    revalidatePath("/");
    return;
  }

  await supabase.from("recurring_expenses").insert({
    user_id: user.id,
    label,
    category,
    amount,
  });

  revalidatePath("/");
  redirect("/");
}

export async function deleteRecurringExpenseAction(formData: FormData) {
  const context = await ensureDefaults();

  if (!context) {
    redirect("/?message=Sign+in+to+save+changes");
  }

  const { supabase, user } = context;
  const expenseId = String(formData.get("expenseId") ?? "").trim();

  if (!expenseId) {
    revalidatePath("/");
    redirect("/");
  }

  await supabase
    .from("recurring_expenses")
    .delete()
    .eq("id", expenseId)
    .eq("user_id", user.id);

  revalidatePath("/");
  redirect("/");
}

export async function addTransactionAction(formData: FormData) {
  const context = await ensureDefaults();

  if (!context) {
    redirect("/?message=Sign+in+to+save+changes");
  }

  const { supabase, user } = context;
  const label = String(formData.get("label") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);

  if (!label || !category || amount <= 0) {
    revalidatePath("/");
    return;
  }

  await supabase.from("transactions").insert({
    user_id: user.id,
    label,
    category,
    amount,
  });

  revalidatePath("/");
}
