import DashboardStatCard from "./DashboardStatCard";

function RoleDashboardLayout({
    user,
    eyebrow,
    description,
    stats,
    children,
}) {
    return (
        <div className="space-y-7">

           
            <header className="mb-7">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {eyebrow}
                </p>

                <h2 className="m-0 text-[clamp(24px,3vw,30px)] font-bold leading-tight tracking-tight text-foreground">
                    Welcome back, {user?.fullName || "there"}
                </h2>

                <p className="mb-0 mt-2.5 max-w-155 text-sm leading-relaxed text-muted-foreground">
                    {description}
                </p>
            </header>


            
            <section
                aria-label="Dashboard statistics"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
            >
                {stats.map((stat) => (
                    <DashboardStatCard
                        key={stat.key}
                        label={stat.label}
                        value={stat.value}
                        description={stat.description}
                        icon={stat.icon}
                    />
                ))}
            </section>


          
            <section
                aria-label="Dashboard information"
                className="grid gap-5 xl:grid-cols-2"
            >
                {children}
            </section>

        </div>
    );
}

export default RoleDashboardLayout;