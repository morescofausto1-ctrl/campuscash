import type { DashboardData } from "@/lib/finance";

export const sampleDashboard: DashboardData = {
  income: 1850,
  goalName: "Emergency fund",
  goalTarget: 600,
  semesterPlan: {
    tuition: 1200,
    books: 250,
    moveIn: 180,
    incomeChange: -150,
  },
  recurringExpenses: [
    { id: "r1", label: "Spotify", category: "Subscriptions", amount: 10.99 },
    { id: "r2", label: "Phone bill", category: "Subscriptions", amount: 35 },
  ],
  categories: [
    { id: "c1", name: "Rent", budgeted: 700 },
    { id: "c2", name: "Food", budgeted: 320 },
    { id: "c3", name: "Transportation", budgeted: 120 },
    { id: "c4", name: "Books", budgeted: 90 },
    { id: "c5", name: "Fun", budgeted: 180 },
    { id: "c6", name: "Subscriptions", budgeted: 45 },
  ],
  transactions: [
    { id: "t1", label: "April rent", category: "Rent", amount: 700 },
    { id: "t2", label: "Trader Joe's", category: "Food", amount: 86.45 },
    { id: "t3", label: "Campus parking", category: "Transportation", amount: 24 },
    { id: "t4", label: "Concert ticket", category: "Fun", amount: 45 },
    { id: "t5", label: "Biology lab manual", category: "Books", amount: 38.2 },
  ],
};
