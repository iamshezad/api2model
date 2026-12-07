import { Suspense } from "react";
import { HomeLauncher } from "@/components/toolkit/HomeLauncher";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-app font-sans text-sm text-app-muted">
          Loading…
        </div>
      }
    >
      <HomeLauncher />
    </Suspense>
  );
}
