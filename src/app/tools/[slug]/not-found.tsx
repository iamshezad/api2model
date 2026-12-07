import Link from "next/link";

export default function ToolNotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 bg-app px-4 text-center">
      <h1 className="font-sans text-lg font-semibold text-app-primary">
        Tool not found
      </h1>
      <p className="max-w-sm font-sans text-[13px] text-app-muted">
        That tool isn’t in the registry yet — or the URL is wrong.
      </p>
      <Link
        href="/"
        className="btn-primary rounded-[var(--app-radius-sm)] border px-3 py-1.5 font-sans text-[13px]"
      >
        Back to home
      </Link>
    </div>
  );
}
