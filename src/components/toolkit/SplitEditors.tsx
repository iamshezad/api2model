"use client";

type SplitEditorsProps = {
  inputLabel?: string;
  outputLabel?: string;
  input: React.ReactNode;
  output: React.ReactNode;
  inputActions?: React.ReactNode;
  outputActions?: React.ReactNode;
  className?: string;
};

export function SplitEditors({
  inputLabel = "Input",
  outputLabel = "Output",
  input,
  output,
  inputActions,
  outputActions,
  className = "",
}: SplitEditorsProps) {
  return (
    <div
      className={`grid min-h-0 flex-1 grid-cols-1 gap-0 lg:grid-cols-2 ${className}`}
    >
      <section className="flex min-h-0 flex-col border-b border-app lg:border-r lg:border-b-0">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-app px-3 py-2">
          <h2 className="font-sans text-[12px] font-medium text-app-secondary">
            {inputLabel}
          </h2>
          {inputActions}
        </div>
        <div className="min-h-0 flex-1">{input}</div>
      </section>
      <section className="flex min-h-0 flex-col">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-app px-3 py-2">
          <h2 className="font-sans text-[12px] font-medium text-app-secondary">
            {outputLabel}
          </h2>
          {outputActions}
        </div>
        <div className="min-h-0 flex-1">{output}</div>
      </section>
    </div>
  );
}
