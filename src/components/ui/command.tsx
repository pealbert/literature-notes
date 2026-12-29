import { Dialog } from "@base-ui/react/dialog";
import { Command as CommandPrimitive } from "cmdk";
import { Search, X } from "lucide-react";

import { InputGroup, InputGroupAddon } from "@/components/ui/input-group";

export function CommandDialog({
	children,
	...props
}: React.PropsWithChildren<Omit<Dialog.Root.Props, "children">>) {
	return (
		<Dialog.Root {...props}>
			<Dialog.Portal>
				<Dialog.Backdrop className="dialog-backdrop" />
				<Dialog.Popup
					data-slot="command-dialog"
					className="command-dialog"
					initialFocus={() => document.querySelector<HTMLInputElement>("[cmdk-input]")}
				>
					<Dialog.Title className="sr-only">Hledat na webu</Dialog.Title>
					<Dialog.Description className="sr-only">
						Hledej díla, autory, žánry, tropy, figury a pojmy z teorie. Diakritiku můžeš vynechat.
					</Dialog.Description>
					{children}
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

export function Command(props: React.ComponentProps<typeof CommandPrimitive>) {
	return <CommandPrimitive data-slot="command" {...props} />;
}

export function CommandInput(props: React.ComponentProps<typeof CommandPrimitive.Input>) {
	return (
		<InputGroup>
			<InputGroupAddon>
				<Search size={18} />
			</InputGroupAddon>
			<CommandPrimitive.Input data-slot="command-input" {...props} />
			<Dialog.Close aria-label="Zavřít hledání">
				<X size={18} />
			</Dialog.Close>
		</InputGroup>
	);
}

export function CommandList(props: React.ComponentProps<typeof CommandPrimitive.List>) {
	return <CommandPrimitive.List data-slot="command-list" {...props} />;
}

export function CommandGroup(props: React.ComponentProps<typeof CommandPrimitive.Group>) {
	return <CommandPrimitive.Group data-slot="command-group" {...props} />;
}

export function CommandItem(props: React.ComponentProps<typeof CommandPrimitive.Item>) {
	return <CommandPrimitive.Item data-slot="command-item" {...props} />;
}

export function CommandEmpty(props: React.ComponentProps<typeof CommandPrimitive.Empty>) {
	return (
		<CommandPrimitive.Empty
			data-slot="command-empty"
			className="py-8 text-center text-sm text-muted-foreground"
			{...props}
		/>
	);
}
