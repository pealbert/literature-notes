import { useEffect } from "react";
import { Toaster as Sonner, toast } from "sonner";

import type { BookmarkToasterProps } from "@/types";

export default function Toaster({ notice, dark }: BookmarkToasterProps) {
	useEffect(() => {
		toast(notice.title, {
			id: notice.id,
			description: notice.added ? "Přidáno k zopakování." : "Odebráno z opakování.",
			action: { label: "Zpět", onClick: notice.undo },
		});
	}, [notice]);

	return (
		<Sonner
			theme={dark ? "dark" : "light"}
			position="bottom-right"
			className="toaster"
			duration={6000}
			containerAriaLabel="Oznámení"
			toastOptions={{
				className: "bookmark-toast",
				actionButtonStyle: { background: "var(--primary)", color: "var(--surface)" },
			}}
		/>
	);
}
