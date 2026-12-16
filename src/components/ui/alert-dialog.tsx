import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";

import { Button } from "@/components/ui/button";

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTitle = AlertDialogPrimitive.Title;
export const AlertDialogDescription = AlertDialogPrimitive.Description;

export function AlertDialogContent(props: AlertDialogPrimitive.Popup.Props) {
	return (
		<AlertDialogPrimitive.Portal>
			<AlertDialogPrimitive.Backdrop className="dialog-backdrop" />
			<AlertDialogPrimitive.Popup
				data-slot="alert-dialog-content"
				className="reset-dialog"
				{...props}
			/>
		</AlertDialogPrimitive.Portal>
	);
}

export function AlertDialogCancel(props: AlertDialogPrimitive.Close.Props) {
	return <AlertDialogPrimitive.Close render={<Button variant="outline" />} {...props} />;
}

export function AlertDialogAction(props: React.ComponentProps<typeof Button>) {
	return <Button data-slot="alert-dialog-action" {...props} />;
}
