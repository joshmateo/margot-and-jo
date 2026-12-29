import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { HomeDashboard } from "@/components/home/home-dashboard";
import { getHomeProvider } from "@/lib/home";
import { getStaticMockSnapshot } from "@/lib/home/providers/mock";

const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

async function LiveHomeView() {
  await connection();
  const snapshot = await getHomeProvider().getSnapshot();
  return <HomeDashboard initialSnapshot={snapshot} />;
}

export default function SmartHomePage() {
  return (
    <div className="relative">
      <div className="bg-stone-950 px-6 pt-4">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-stone-300 transition hover:bg-white/10 hover:text-white"
          >
            ← Back to Batter Together Cookbook
          </Link>
        </div>
      </div>
      {isStaticExport ? (
        <HomeDashboard initialSnapshot={getStaticMockSnapshot()} staticMode />
      ) : (
        <Suspense
          fallback={
            <main className="min-h-screen bg-stone-950 p-10 text-stone-400">
              Loading Home View…
            </main>
          }
        >
          <LiveHomeView />
        </Suspense>
      )}
    </div>
  );
}
