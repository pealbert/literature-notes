import { ArrowLeft, ArrowRight, Check, CircleCheck, RotateCcw, Shuffle, Star } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { FlashcardStage } from "@/components/FlashcardStage";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { shuffle } from "@/lib/books";
import { flashcards } from "@/lib/quiz";
import type { FlashcardsProps } from "@/types";

export function Flashcards({ pool, topic, stars }: FlashcardsProps) {
	const [deck, setDeck] = useState(() => flashcards(pool, topic));
	const [review, setReview] = useState(false);
	const [index, setIndex] = useState(0);
	const [flipped, setFlipped] = useState(false);

	const starred = deck.filter((item) => stars.ids.has(item.id));
	const cards = review ? starred : deck;
	const card = cards[index];
	const last = index === cards.length - 1;

	const panel = useRef<HTMLElement>(null);
	const face = useRef<HTMLButtonElement>(null);
	const finish = useRef<HTMLHeadingElement>(null);

	function goTo(position: number) {
		if (position < 0 || position > cards.length) return;
		setIndex(position);
		setFlipped(false);
	}

	function startOver(onlyStarred: boolean) {
		setReview(onlyStarred);
		goTo(0);
		requestAnimationFrame(() => face.current?.focus());
	}

	function toggleStar() {
		stars.toggle(card.id);

		if (review) {
			if (starred.length === 1) {
				setReview(false);
				setIndex(deck.indexOf(card));
			} else {
				goTo(Math.min(index, starred.length - 2));
			}
		}
	}

	const handleKey = useEffectEvent((event: KeyboardEvent) => {
		if (
			event.defaultPrevented ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.isComposing
		)
			return;
		const page =
			event.target === document.body ||
			(event.target instanceof HTMLElement && event.target.tagName === "MAIN");
		if (!page && !(event.target instanceof Node && panel.current?.contains(event.target))) return;

		if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
			event.preventDefault();
			goTo(index + (event.key === "ArrowRight" ? 1 : -1));
			face.current?.focus();
		} else if (page && event.key === " " && !event.repeat) {
			event.preventDefault();
			face.current?.focus();
			setFlipped((value) => !value);
		}
	});

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			handleKey(event);
		}
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, []);

	useEffect(() => {
		if (!card) finish.current?.focus();
	}, [card]);

	if (!card) {
		return (
			<section className="study-panel text-center">
				<CircleCheck className="mx-auto text-primary" size={40} aria-hidden="true" />
				<h2 ref={finish} tabIndex={-1}>
					Sada dokončena
				</h2>
				<p>
					Projité kartičky {cards.length} / {cards.length}
				</p>
				{starred.length > 0 && (
					<Button onClick={() => startOver(true)}>
						<Star /> Zopakovat označené ({starred.length})
					</Button>
				)}
				<Button variant={starred.length ? "outline" : "default"} onClick={() => startOver(false)}>
					<RotateCcw /> Projít celou sadu znovu
				</Button>
			</section>
		);
	}

	const { book, prompt, detail, correct } = card;
	const caption = book ? prompt + " · " + detail : prompt;
	const question = book?.oralExam.question ?? detail;
	const nextLabel = last ? "Dokončit sadu" : "Další kartička";
	const position = "Kartička " + (index + 1) + " z " + cards.length;

	return (
		<section className="flashcards" ref={panel} aria-label="Kartičky">
			<FlashcardStage
				card={card}
				ref={face}
				flipped={flipped}
				starred={stars.ids.has(card.id)}
				onFlip={() => setFlipped(!flipped)}
				onSwipe={(direction) => goTo(index + direction)}
				onToggleStar={toggleStar}
			/>

			<div className="card-controls">
				<Button
					variant="ghost"
					className="h-11"
					aria-label="Zamíchat kartičky"
					disabled={cards.length < 2}
					onClick={() => {
						setDeck(shuffle(deck));
						goTo(0);
					}}
				>
					<Shuffle />
					<span>Zamíchat</span>
				</Button>
				<div className="card-navigation">
					<Button
						variant="outline"
						size="icon-lg"
						className="size-11 rounded-full"
						disabled={index === 0}
						aria-label="Předchozí kartička"
						aria-keyshortcuts="ArrowLeft"
						onClick={() => goTo(index - 1)}
					>
						<ArrowLeft className="size-5" />
					</Button>
					<span aria-live="polite" aria-atomic="true">
						<span aria-hidden="true">
							{index + 1} / {cards.length}
						</span>
						<span className="sr-only">
							{position}. {flipped ? correct : caption + " " + question.replaceAll("**", "")}
						</span>
					</span>
					<Button
						size="icon-lg"
						className="size-11 rounded-full"
						aria-label={nextLabel}
						aria-keyshortcuts="ArrowRight"
						onClick={() => goTo(index + 1)}
					>
						{last ? <Check className="size-5" /> : <ArrowRight className="size-5" />}
					</Button>
				</div>
				<Button
					variant="ghost"
					className="h-11"
					disabled={!starred.length}
					aria-pressed={review}
					aria-label={"Pouze označené kartičky (" + starred.length + ")"}
					onClick={() => startOver(!review)}
				>
					<Star fill={review ? "currentColor" : "none"} />
					<span>Označené</span> {starred.length}
				</Button>
			</div>

			<Progress
				value={index + 1}
				max={cards.length}
				aria-label="Postup v sadě"
				aria-valuetext={position}
			/>
			<p className="card-shortcuts">
				<span className="swipe-hint">Přejetím do stran můžeš listovat.</span>
				<span>
					<kbd>←</kbd> <kbd>→</kbd> Listovat
				</span>
				<span>
					<kbd>Mezerník</kbd> Otočit
				</span>
			</p>
		</section>
	);
}
