import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { lazy, Suspense } from "react";

import type { TooltipContentProps } from "@/types";

function TooltipProvider({ delay = 400, ...props }: TooltipPrimitive.Provider.Props) {
	return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
	return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
	return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

const TooltipPopup = lazy(() => import("./tooltip-popup"));

function TooltipContent(props: TooltipContentProps) {
	return (
		<TooltipPrimitive.Portal>
			<Suspense fallback={null}>
				<TooltipPopup {...props} />
			</Suspense>
		</TooltipPrimitive.Portal>
	);
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
