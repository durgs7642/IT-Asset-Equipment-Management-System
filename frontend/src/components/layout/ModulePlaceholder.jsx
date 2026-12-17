import { Construction } from "lucide-react";

function ModulePlaceholder({ title }) {
  return (
    <section
      className="flex max-w-[760px] items-start gap-4 rounded-xl border border-border bg-card p-6 max-[520px]:p-[18px]"
      aria-labelledby="module-placeholder-title"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Construction aria-hidden="true" />
      </span>
      <div>
        <h2 className="m-0 text-lg font-semibold text-foreground" id="module-placeholder-title">{title}</h2>
        <p className="mb-0 mt-1.5 text-sm leading-relaxed text-muted-foreground">
          This section is ready for its feature implementation.
        </p>
      </div>
    </section>
  );
}

export default ModulePlaceholder;
