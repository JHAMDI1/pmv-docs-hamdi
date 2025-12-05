import { cn } from '@workspace/ui/lib/utils';

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    description?: string;
}

export function PageHeader({
    title,
    description,
    className,
    ...props
}: PageHeaderProps) {
    return (
        <div className={cn('grid gap-1', className)} {...props}>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            {description && (
                <p className="text-lg text-muted-foreground">{description}</p>
            )}
        </div>
    );
}
