import { LucideIcon, Construction } from 'lucide-react';

interface PlaceholderViewProps {
  title: string;
  description: string;
  icon?: LucideIcon;
}

export function PlaceholderView({
  title,
  description,
  icon: Icon = Construction,
}: PlaceholderViewProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-6">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <Icon className="h-10 w-10 text-primary" />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-foreground">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
        <div className="mt-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm text-muted-foreground">
            <Construction className="h-4 w-4" />
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}
