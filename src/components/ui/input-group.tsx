import { Input as InputPrimitive } from "@base-ui/react/input";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div data-slot="input-group" role="group" className={cn("searchbox", className)} {...props} />
	);
}

export function InputGroupAddon(props: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="input-group-addon"
			data-align="inline-start"
			onClick={(e) => e.currentTarget.parentElement?.querySelector("input")?.focus()}
			{...props}
		/>
	);
}

export function InputGroupInput(props: React.ComponentProps<"input">) {
	return <InputPrimitive data-slot="input-group-control" {...props} />;
}

export function InputGroupButton(props: React.ComponentProps<typeof Button>) {
	return <Button type="button" variant="ghost" size="icon-xs" {...props} />;
}
