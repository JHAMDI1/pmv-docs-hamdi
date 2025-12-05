import { cn } from '@workspace/ui/lib/utils';
import { Package } from 'lucide-react';

export function PMVDocsLogo({ className }: { className?: string }) {
    return (
        <div className={cn('flex items-center justify-center rounded-lg bg-primary text-primary-foreground', className)}>
            <Package className="h-5 w-5" />
        </div>
    );
}
