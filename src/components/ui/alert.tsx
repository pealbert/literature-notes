import { cn } from "@/lib/utils";

export function Alert({ className, ...props }: React.ComponentProps<"div">) {
	return <div data-slot="alert" role="alert" className={cn("my-2.5", className)} {...props} />;
}

export function AlertTitle(props: React.ComponentProps<"strong">) {
	return <strong data-slot="alert-title" {...props} />;
}

export function AlertDescription(props: React.ComponentProps<"span">) {
	return <span data-slot="alert-description" {...props} />;
}
