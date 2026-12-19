import { useEffect } from "react";

import { storageKeys } from "@/constants/storage";
import { useSelection } from "@/lib/selection";
import { readPref } from "@/lib/storage";
import type { FlashcardStars } from "@/types";

function storedIds(): Set<string> {
	try {
		const ids: unknown = JSON.parse(readPref(storageKeys.starredCards) ?? "[]");
		if (Array.isArray(ids)) {
			return new Set(ids.filter((id) => typeof id === "string" && /^[a-z]+\/[a-z0-9-]+$/.test(id)));
		}
	} catch {
		// Poškozený záznam nebrání procvičování.
	}

	return new Set();
}

export async function readStarredCards(ids = storedIds()): Promise<Set<string>> {
	if (!ids.size) return ids;

	const quiz = await import("@/lib/quiz").catch(() => null);
	if (!quiz) return ids;
	const { savedFlashcards } = quiz;
	return new Set(
		savedFlashcards(ids)
			.reverse()
			.map((card) => card.id),
	);
}

export function useFlashcardStars(): FlashcardStars {
	const { ids, setIds, update } = useSelection(storageKeys.starredCards, storedIds);

	useEffect(() => {
		void readStarredCards(ids).then((valid) => {
			if (valid.size !== ids.size) setIds((current) => (current === ids ? valid : current));
		});
	}, [ids, setIds]);

	function toggle(id: string) {
		update(id, !ids.has(id));
	}

	return { ids, toggle };
}
