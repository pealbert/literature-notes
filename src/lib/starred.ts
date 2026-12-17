import { useState } from "react";

import { readPref, savePref } from "@/lib/books";
import type { FlashcardStars } from "@/types";

const storageKey = "starredCards";

export function readStarredCards(): Set<string> {
	try {
		const ids: unknown = JSON.parse(readPref(storageKey) ?? "[]");
		if (Array.isArray(ids)) {
			return new Set(ids.filter((id) => typeof id === "string" && /^[a-z]+\/[a-z0-9-]+$/.test(id)));
		}
	} catch {
		// Poškozený záznam nebrání procvičování.
	}

	return new Set();
}

export function useFlashcardStars(): FlashcardStars {
	const [ids, setIds] = useState(readStarredCards);

	function toggle(id: string) {
		const next = new Set(ids);
		if (!next.delete(id)) next.add(id);
		setIds(next);
		savePref(storageKey, JSON.stringify([...next]));
	}

	return { ids, toggle };
}
