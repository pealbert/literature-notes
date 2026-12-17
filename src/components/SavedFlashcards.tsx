import { ChevronDown } from "lucide-react";
import { useRef, useState } from "react";

import { FlashcardStage } from "@/components/FlashcardStage";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { savedFlashcards } from "@/lib/quiz";
import type { FlashcardStars } from "@/types";

export default function SavedFlashcards({ ids, toggle }: FlashcardStars) {
	const cards = savedFlashcards(ids);
	const [flipped, setFlipped] = useState<string | null>(null);
	const [showAll, setShowAll] = useState(false);
	const section = useRef<HTMLElement>(null);
	const visible = showAll ? cards : cards.slice(0, 6);

	function remove(id: string, index: number) {
		toggle(id);
		requestAnimationFrame(() => {
			const buttons = section.current?.querySelectorAll<HTMLButtonElement>(".flashcard");
			const next = buttons?.[index] ?? buttons?.[index - 1] ?? section.current?.querySelector("a");
			next?.focus();
		});
	}

	return (
		<section className="mb-7" ref={section}>
			{cards.length ? (
				<Collapsible defaultOpen>
					<h2 className="catalog-heading">
						<CollapsibleTrigger className="group flex items-center gap-2 rounded-md hover:text-primary">
							Označené kartičky
							<span className="count" aria-live="polite">
								{cards.length}
							</span>
							<ChevronDown
								size={18}
								aria-hidden="true"
								className="group-aria-expanded:rotate-180"
							/>
						</CollapsibleTrigger>
					</h2>
					<CollapsibleContent>
						<div className="saved-cards">
							{visible.map((card, index) => (
								<FlashcardStage
									key={card.id}
									card={card}
									flipped={flipped === card.id}
									onFlip={() => setFlipped(flipped === card.id ? null : card.id)}
									starred
									onToggleStar={() => remove(card.id, index)}
								/>
							))}
						</div>
						{cards.length > 6 && (
							<Button
								className="mt-4"
								variant="outline"
								aria-expanded={showAll}
								onClick={() => setShowAll(!showAll)}
							>
								{showAll ? "Zobrazit méně" : "Zobrazit všechny kartičky (" + cards.length + ")"}
							</Button>
						)}
					</CollapsibleContent>
				</Collapsible>
			) : (
				<>
					<h2 className="catalog-heading">
						Označené kartičky <span className="count">0</span>
					</h2>
					<p className="text-sm text-muted-foreground">
						V{" "}
						<a className="text-primary underline underline-offset-3" href="/practice/flashcards">
							procvičování
						</a>{" "}
						si kartičky uložíš hvězdičkou.
					</p>
				</>
			)}
		</section>
	);
}
