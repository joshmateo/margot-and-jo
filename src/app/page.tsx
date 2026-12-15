import { Suspense } from "react";
import { connection } from "next/server";
import { HomeDashboard } from "@/components/home-dashboard";
import { getHomeProvider } from "@/lib/home";

async function LiveHomeView() {
  await connection();
  const snapshot = await getHomeProvider().getSnapshot();
  return <HomeDashboard initialSnapshot={snapshot} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-stone-950 p-10 text-stone-400">
          Loading Home View…
        </main>
      }
    >
      <LiveHomeView />
    </Suspense>
  );
}
