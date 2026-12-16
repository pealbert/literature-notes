import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import { cn } from "@/lib/utils";
import type { TooltipContentProps } from "@/types";

export default function TooltipPopup({
	className,
	side = "top",
	sideOffset = 4,
	align = "center",
	alignOffset = 0,
	children,
	...props
}: TooltipContentProps) {
	return (
		<TooltipPrimitive.Positioner
			align={align}
			alignOffset={alignOffset}
			side={side}
			sideOffset={sideOffset}
			className="isolate z-50"
		>
			<TooltipPrimitive.Popup
				data-slot="tooltip-content"
				role="tooltip"
				className={cn(
					"max-w-xs rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-sm",
					className,
				)}
				{...props}
			>
				{children}
			</TooltipPrimitive.Popup>
		</TooltipPrimitive.Positioner>
	);
}
