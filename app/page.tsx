import { HomeGate } from "@/components/home-gate";
import { getDashboardState } from "@/lib/dashboard-data";

type Props = {
  searchParams?: Promise<{ message?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const params = await searchParams;
  const state = await getDashboardState();

  return (
    <HomeGate
      configured={state.configured}
      isAuthenticated={state.isAuthenticated}
      userEmail={state.userEmail}
      data={state.data}
      message={params?.message}
    />
  );
}
