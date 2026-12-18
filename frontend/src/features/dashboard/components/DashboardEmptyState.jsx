function DashboardEmptyState({title, description}){
    return (
        <div className="rounded-lg border-dashed border-border bg-muted/30 px-5 py-8 text-center">
            <h3 className="m-0 text-sm font-semibold text-foreground">
                {title}
            </h3>

            <p className="mb-0 mt-2 text-xs leading-relaxed text-muted-foreground">
                {description}
            </p>
        </div>
    )
}

export default DashboardEmptyState;