import { cn } from "@/lib/utils";

export function Empty({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="empty" className={cn("empty", className)} {...props} />;
}

export function EmptyTitle(props: React.ComponentProps<"div">) {
	return <div data-slot="empty-title" {...props} />;
}

export function EmptyContent(props: React.ComponentProps<"div">) {
	return <div data-slot="empty-content" {...props} />;
}
