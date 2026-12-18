function DashboardPanel({
    title,
    description,
    icon: Icon,
    children,
}) {
    return (
        <section className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-sm">
            <header className="flex items-start gap-3">
                {Icon && (
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                        <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                )}

                <div className="min-w-0">
                    <h2 className="m-0 text-sm font-semibold text-foreground">
                        {title}
                    </h2>

                    <p className="mb-0 mt-1 text-xs leading-relaxed text-muted-foreground">
                        {description}
                    </p>
                </div>
            </header>

            <div className="mt-5">
                {children}
            </div>
        </section>
    );
}

export default DashboardPanel;