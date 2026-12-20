import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { storageKeys } from "@/constants/storage";
import { dailyReview, resumeReview, reviewDay } from "@/lib/daily-review";
import { flashcardFront } from "@/lib/quiz";
import { readPref, savePref } from "@/lib/storage";
import type { DailyReviewProps, Flashcard, ReviewSessionProps } from "@/types";

import "./DailyReview.css";

export default function DailyReview({ marks, starred }: DailyReviewProps) {
	const [day, setDay] = useState(() => reviewDay(new Date()));

	useEffect(() => {
		const midnight = new Date();
		midnight.setHours(24, 0, 0, 0);
		const timer = window.setTimeout(
			() => setDay(reviewDay(new Date())),
			midnight.getTime() - Date.now(),
		);
		return () => window.clearTimeout(timer);
	}, [day]);

	const review = dailyReview(marks, starred, day);
	return <ReviewSession key={review.key} review={review} />;
}

function ReviewSession({ review }: ReviewSessionProps) {
	const [queue, setQueue] = useState(() => resumeReview(review, readPref(storageKeys.dailyReview)));
	const [active, setActive] = useState(false);
	const [revealed, reveal] = useState(false);
	const [started, setStarted] = useState(
		queue.length < review.cards.length || queue[0] !== review.cards[0],
	);
	const startButton = useRef<HTMLButtonElement>(null);
	const question = useRef<HTMLHeadingElement>(null);
	const answer = useRef<HTMLDivElement>(null);

	const card = active ? queue[0] : undefined;
	const front = card && flashcardFront(card);
	const done = review.cards.length - queue.length;
	const progress = "Hotovo " + done + " z " + review.cards.length;

	function updateQueue(next: Flashcard[]) {
		setQueue(next);
		savePref(
			storageKeys.dailyReview,
			JSON.stringify({ key: review.key, remaining: next.map((item) => item.id) }),
		);
	}

	function showQuestion(show: boolean) {
		setActive(show);
		reveal(false);
		requestAnimationFrame(() => (show ? question : startButton).current?.focus());
	}

	function start() {
		if (!queue.length) updateQueue(review.cards);
		setStarted(true);
		showQuestion(true);
	}

	function rate(repeat: boolean) {
		const next = queue.slice(1);
		if (repeat) next.push(queue[0]);
		updateQueue(next);
		showQuestion(next.length > 0);
	}

	function showAnswer() {
		reveal(true);
		requestAnimationFrame(() => {
			answer.current?.focus({ preventScroll: true });
			answer.current?.scrollIntoView({ block: "nearest" });
		});
	}

	return (
		<section className="daily-review" aria-labelledby="daily-title">
			<div className="daily-summary">
				<h2 id="daily-title">{queue.length ? "Dnes k zopakování" : "Pro dnešek hotovo"}</h2>
				<p className="daily-meta" role="status">
					{review.sample ? "Ukázková sada" : "Z uložených položek"} · {progress}
				</p>
				<Progress
					value={done}
					max={review.cards.length}
					aria-label="Dnešní opakování"
					aria-valuetext={progress}
				/>
			</div>
			{card && front ? (
				<div className="daily-question">
					<p className="daily-label" id="daily-caption">
						{front.caption}
					</p>
					<h3 ref={question} tabIndex={-1} aria-describedby="daily-caption">
						<MarkedExample text={front.question} />
					</h3>
					{revealed && (
						<div className="daily-answer" ref={answer} tabIndex={-1}>
							<p>{card.correct}</p>
							{card.explanation && <p className="daily-meta">{card.explanation}</p>}
						</div>
					)}
					<div className="daily-actions">
						{revealed ? (
							<>
								<Button size="lg" variant="outline" onClick={() => rate(true)}>
									<RotateCcw /> Ještě jednou
								</Button>
								<Button size="lg" onClick={() => rate(false)}>
									<Check /> Umím
								</Button>
							</>
						) : (
							<Button size="lg" onClick={showAnswer}>
								Ukázat odpověď
							</Button>
						)}
						<Button variant="ghost" onClick={() => showQuestion(false)}>
							Pozastavit
						</Button>
					</div>
				</div>
			) : (
				<Button
					ref={startButton}
					variant={queue.length ? "default" : "outline"}
					size="lg"
					onClick={start}
				>
					{queue.length ? (
						<>
							{started ? "Pokračovat" : "Začít opakování"} <ArrowRight />
						</>
					) : (
						<>
							<RotateCcw /> Projít znovu
						</>
					)}
				</Button>
			)}
		</section>
	);
}
