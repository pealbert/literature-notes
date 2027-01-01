import { useEffect } from "react";

import { storageKeys } from "@/constants/storage";
import { useSelection } from "@/lib/selection";
import { readIdList } from "@/lib/storage";
import type { FlashcardStars } from "@/types";

function storedIds(): Set<string> {
	return new Set(
		readIdList(storageKeys.starredCards).filter((id) => /^[a-z]+\/[a-z0-9-]+$/.test(id)),
	);
}

export async function readStarredCards(ids = storedIds()): Promise<Set<string>> {
	if (!ids.size) return ids;

	const quiz = await import("@/lib/quiz").catch(() => null);
	if (!quiz) return ids;
	return new Set(quiz.cardsInSelectionOrder(ids).map((card) => card.id));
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
