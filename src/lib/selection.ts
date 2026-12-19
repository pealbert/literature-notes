import { useEffect, useRef, useState } from "react";

import { savePref } from "@/lib/storage";
import type { StorageKey } from "@/types";

export function useSelection(storageKey: StorageKey, read: () => Set<string>) {
	const [ids, setIds] = useState(read);
	const session = useRef<Set<string> | null>(null);

	useEffect(() => {
		function sync(event: StorageEvent) {
			if ((event.key === storageKey || event.key === null) && !session.current) setIds(read());
		}

		window.addEventListener("storage", sync);
		return () => window.removeEventListener("storage", sync);
	}, [storageKey, read]);

	function update(id: string, include: boolean) {
		function write() {
			const next = new Set(session.current ?? read());
			if (include) next.add(id);
			else next.delete(id);

			session.current = savePref(storageKey, JSON.stringify([...next])) ? null : next;
			setIds(next);
		}

		// Serialize simultaneous edits from different tabs where Web Locks are available.
		if (navigator.locks) void navigator.locks.request(storageKey, write).catch(write);
		else write();
	}

	return { ids, update, setIds };
}
