const StatCard = ({
    label,
    value,
    description,
    icon: Icon,
}) => {
    return (
        <section className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <p className="m-0 text-[13px] font-medium text-muted-foreground">
                    {label}
                </p>

                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Icon
                        aria-hidden="true"
                        className="size-4.5"
                    />
                </span>
            </div>

            <p className="mb-0 mt-4 text-3xl font-bold tracking-tight text-foreground">
                {value ?? "—"}
            </p>

            {description && (
                <p className="mb-0 mt-2 text-xs leading-relaxed text-muted-foreground">
                    {description}
                </p>
            )}
        </section>
    );
};

export default StatCard;