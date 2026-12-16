import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetTitle = SheetPrimitive.Title;
export const SheetDescription = SheetPrimitive.Description;

export function SheetContent({ children, ...props }: SheetPrimitive.Popup.Props) {
	return (
		<SheetPrimitive.Portal>
			<SheetPrimitive.Backdrop className="dialog-backdrop" />
			<SheetPrimitive.Popup data-slot="sheet-content" className="contents-sheet" {...props}>
				<SheetPrimitive.Close
					aria-label="Zavřít obsah"
					className="absolute top-4 right-4 grid size-9 place-items-center rounded-lg hover:bg-muted"
				>
					<X size={18} />
				</SheetPrimitive.Close>
				{children}
			</SheetPrimitive.Popup>
		</SheetPrimitive.Portal>
	);
}
