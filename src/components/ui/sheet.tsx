import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import type { SheetContentProps } from "@/types";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetTitle = SheetPrimitive.Title;
export const SheetDescription = SheetPrimitive.Description;

export function SheetContent({
	children,
	closeLabel = "Zavřít obsah",
	backdropRef,
	...props
}: SheetContentProps) {
	return (
		<SheetPrimitive.Portal>
			<SheetPrimitive.Backdrop
				ref={backdropRef}
				className="dialog-backdrop data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:transition-opacity motion-safe:duration-200"
			/>
			<SheetPrimitive.Popup data-slot="sheet-content" className="contents-sheet" {...props}>
				<SheetPrimitive.Close
					aria-label={closeLabel}
					className="absolute top-4 right-4 grid size-9 place-items-center rounded-lg hover:bg-muted"
				>
					<X size={18} />
				</SheetPrimitive.Close>
				{children}
			</SheetPrimitive.Popup>
		</SheetPrimitive.Portal>
	);
}
