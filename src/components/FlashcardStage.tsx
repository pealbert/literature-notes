import { BookOpen, CircleCheck, Layers, RotateCw, Star } from "lucide-react";
import { useRef, type PointerEvent } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { bookUrl } from "@/lib/books";
import { flashcardFront } from "@/lib/quiz";
import type { FlashcardStageProps } from "@/types";

export function FlashcardStage({
	card,
	flipped,
	starred,
	onFlip,
	onToggleStar,
	onSwipe,
	ref,
}: FlashcardStageProps) {
	const start = useRef<PointerEvent<HTMLButtonElement> | null>(null);
	const swiped = useRef(false);

	function swipe(event: PointerEvent<HTMLButtonElement>) {
		const from = start.current;
		start.current = null;
		if (!onSwipe || !from || event.pointerId !== from.pointerId) return;

		const dx = event.clientX - from.clientX;
		const dy = event.clientY - from.clientY;
		if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;

		swiped.current = true;
		// Leave swipes starting in the right margin to the mobile menu.
		if (
			from.pointerType === "touch" &&
			from.clientX > event.currentTarget.getBoundingClientRect().right
		)
			return;
		onSwipe(dx < 0 ? 1 : -1);
	}

	const { book, correct, explanation } = card;
	const { caption, question, plainQuestion } = flashcardFront(card);
	const starLabel = starred ? "Odebrat z označených" : "Označit k zopakování";

	return (
		<div className="card-stage">
			<button
				type="button"
				className="flashcard"
				ref={ref}
				aria-keyshortcuts="Space Enter"
				onClick={(event) => {
					if (!swiped.current || event.detail === 0) onFlip();
				}}
				onPointerDown={(event) => {
					swiped.current = false;
					start.current = event.isPrimary ? event : null;
				}}
				onPointerCancel={() => {
					start.current = null;
				}}
				onPointerUp={swipe}
			>
				<span className="card-turn" data-flipped={flipped} key={card.id}>
					<span className="card-side" aria-hidden={flipped}>
						<span className="eyebrow">
							<Layers size={16} aria-hidden="true" />
							Otázka
						</span>
						<span className="card-content">
							<span className="card-caption">{caption}</span>
							<span className="card-main">
								<MarkedExample text={question} />
							</span>
						</span>
					</span>
					<span className="card-side card-back" aria-hidden={!flipped}>
						<span className="eyebrow">
							<CircleCheck size={16} aria-hidden="true" />
							Odpověď
						</span>
						<span className="card-content">
							<span className="card-main">{correct}</span>
							{explanation && <span className="card-notes">{explanation}</span>}
						</span>
					</span>
				</span>
				<span className="card-flip-hint">
					<RotateCw size={15} aria-hidden="true" /> Otočit kartičku
				</span>
			</button>
			<div className="card-tools">
				{book && (
					<a href={bookUrl(book)} aria-label={"Otevřít rozbor díla " + book.title}>
						<BookOpen size={17} aria-hidden="true" /> Rozbor
					</a>
				)}
				{card.theory && flipped && (
					<a
						href={card.theory.href}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Vysvětlení v teorii (nová karta)"
					>
						<BookOpen size={17} aria-hidden="true" /> Teorie
					</a>
				)}
				<Tooltip>
					<TooltipTrigger
						render={<Button size="icon-lg" variant="ghost" />}
						aria-label={
							onSwipe ? "Označit k zopakování" : "Odebrat z označených – " + plainQuestion
						}
						aria-pressed={onSwipe ? starred : undefined}
						onClick={onToggleStar}
					>
						<Star className="size-5" fill={starred ? "currentColor" : "none"} />
					</TooltipTrigger>
					<TooltipContent>{starLabel}</TooltipContent>
				</Tooltip>
			</div>
		</div>
	);
}
