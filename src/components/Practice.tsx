import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { Flashcards } from "@/components/Flashcards";
import { MarkedExample } from "@/components/MarkedExample";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogTitle,
	AlertDialogDescription,
	AlertDialogCancel,
	AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyTitle, EmptyContent } from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { modes, quizLengths, theoryTopics, topics } from "@/constants/practice";
import { books } from "@/lib/books";
import { questions } from "@/lib/quiz";
import type {
	PendingQuizAction,
	PracticeProps,
	PracticeTopic,
	QuizLength,
	QuizSessionProps,
} from "@/types";

export function Practice({ bookId, mode, marks, stars, leaveQuiz }: PracticeProps) {
	const onlyId = useId();
	const lengthId = useId();
	const [only, setOnly] = useState(false);
	const single = mode === "flashcards" ? books.find((b) => b.id === bookId) : undefined;
	const [topic, setTopic] = useState<PracticeTopic>(single ? "books" : "all");
	const isTheory = topic === "theory" || theoryTopics.some(({ id }) => id === topic);
	const [selectedLength, setLength] = useState<QuizLength>(quizLengths[0]);
	const [previewIndex, setPreviewIndex] = useState<number | null>(null);
	const [started, setStarted] = useState(false);
	const [pending, setPending] = useState<PendingQuizAction | null>(null);
	const [sessionMarks, setSessionMarks] = useState<readonly string[] | null>(null);
	const selected = mode === "quiz" ? (sessionMarks ?? marks) : marks;
	const pool =
		topic === "books" && single
			? [single]
			: topic === "books" && only
				? books.filter((b) => selected.includes(b.id))
				: books;
	const poolKey = only && topic === "books" ? pool.map((book) => book.id).join("/") : "";
	const lengths = quizLengths.filter(
		(length) => topic !== "books" || length === "all" || length <= pool.length,
	);
	const quizLength = lengths.includes(selectedLength) ? selectedLength : "all";
	const lengthIndex = lengths.indexOf(quizLength);
	const lastIndex = lengths.length - 1;
	const displayedLength = lengths[previewIndex ?? lengthIndex] ?? quizLength;
	const lengthLabel = displayedLength === "all" ? "Všechny" : String(displayedLength);

	useLayoutEffect(() => {
		// Keep the same deck through scoring, even if another tab changes bookmarks.
		if (started && only && topic === "books") setSessionMarks((current) => current ?? marks);
	}, [started, only, topic, marks]);

	useLayoutEffect(() => {
		if (!started) return;
		leaveQuiz.current = (action) => setPending({ action, leaving: true });

		function warnBeforeUnload(event: BeforeUnloadEvent) {
			event.preventDefault();
			event.returnValue = true;
		}

		window.addEventListener("beforeunload", warnBeforeUnload);
		return () => {
			leaveQuiz.current = null;
			window.removeEventListener("beforeunload", warnBeforeUnload);
		};
	}, [started, leaveQuiz]);

	function requestRestart(action: () => void) {
		function restart() {
			setSessionMarks(null);
			action();
		}
		if (started) setPending({ action: restart });
		else restart();
	}

	return (
		<>
			<header className="page-heading">
				<h1>Procvičování</h1>
				<p>
					Ověř si znalosti v testu nebo si zopakuj četbu, jazyk a literární teorii na kartičkách.
				</p>
			</header>
			<nav className="tabs" aria-label="Způsob procvičování">
				{modes.map((m) => (
					<a
						key={m.id}
						href={"/practice/" + m.id}
						aria-current={mode === m.id ? "page" : undefined}
					>
						<m.icon size={16} />
						{m.label}
					</a>
				))}
			</nav>
			<div className="practice-controls">
				<ToggleGroup
					aria-label="Téma procvičování"
					value={[isTheory ? "theory" : topic]}
					onValueChange={([next]) => {
						if (next && next !== topic && !(next === "theory" && isTheory))
							requestRestart(() => setTopic(next));
					}}
				>
					{topics.map(({ id, label }) => (
						<ToggleGroupItem key={id} value={id}>
							{label}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				{mode === "quiz" && (
					<div className="quiz-length">
						<span id={lengthId}>Počet otázek</span>
						<Slider
							aria-labelledby={lengthId}
							aria-valuetext={lengthLabel}
							aria-describedby={lengthId + "-value"}
							min={0}
							max={Math.max(1, lastIndex)}
							value={previewIndex ?? lengthIndex}
							disabled={lastIndex === 0}
							onValueChange={setPreviewIndex}
							onValueCommitted={(index) => {
								setPreviewIndex(null);
								if (index !== lengthIndex) requestRestart(() => setLength(lengths[index]));
							}}
						>
							<span className="slider-marks" aria-hidden="true">
								{lengths.map((length) => (
									<span key={length} />
								))}
							</span>
						</Slider>
						<output id={lengthId + "-value"}>{lengthLabel}</output>
					</div>
				)}
			</div>
			{isTheory && (
				<ToggleGroup
					aria-label="Kapitola teorie"
					value={[topic]}
					onValueChange={([next]) => {
						if (next && next !== topic) requestRestart(() => setTopic(next));
					}}
				>
					<ToggleGroupItem value="theory">Všechny kapitoly</ToggleGroupItem>
					{theoryTopics.map(({ id, label }) => (
						<ToggleGroupItem key={id} value={id}>
							{label}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
			)}
			{topic === "books" && single && (
				<p>
					{single.title} ·{" "}
					<a className="text-primary underline" href="/practice/flashcards">
						Všechny kartičky
					</a>
				</p>
			)}
			{topic === "books" && !single && (
				<label className="check" htmlFor={onlyId}>
					<Checkbox
						id={onlyId}
						checked={only}
						onCheckedChange={(checked) => requestRestart(() => setOnly(checked))}
					/>
					Pouze knihy k zopakování ({marks.length})
				</label>
			)}
			{topic === "books" && !pool.length ? (
				<Empty>
					<EmptyTitle>
						<h2>Zatím tu nejsou žádné knihy.</h2>
					</EmptyTitle>
					<EmptyContent>
						<a href="/">Označit knihy v knihovně →</a>
					</EmptyContent>
				</Empty>
			) : mode === "flashcards" ? (
				<Flashcards
					key={[topic, only, poolKey].join("-")}
					topic={topic}
					pool={pool}
					stars={stars}
				/>
			) : (
				<QuizSession
					key={[topic, only, poolKey, quizLength].join("-")}
					topic={topic}
					quizLength={quizLength}
					pool={pool}
					onProgress={setStarted}
					onRestart={requestRestart}
				/>
			)}
			<AlertDialog
				open={pending !== null}
				onOpenChange={(open) => {
					if (!open) setPending(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogTitle>
						{pending?.leaving ? "Opustit test?" : "Začít test znovu?"}
					</AlertDialogTitle>
					<AlertDialogDescription>
						Přijdeš o dosavadní odpovědi i skóre v tomto testu.
					</AlertDialogDescription>
					<div className="mt-6 flex flex-wrap justify-end gap-2">
						<AlertDialogCancel>Pokračovat v testu</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								if (pending?.leaving) setSessionMarks(null);
								pending?.action();
								setPending(null);
							}}
						>
							{pending?.leaving ? "Opustit test" : "Začít znovu"}
						</AlertDialogAction>
					</div>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

function QuizSession({ topic, quizLength, pool, onProgress, onRestart }: QuizSessionProps) {
	const progressId = useId();
	const promptId = useId();
	const detailId = useId();
	const feedbackId = useId();
	const heading = useRef<HTMLHeadingElement>(null);
	const continueButton = useRef<HTMLButtonElement>(null);
	const previousIndex = useRef(0);

	const createDeck = () => questions(pool, topic, quizLength);
	const [deck, setDeck] = useState(createDeck),
		[index, setIndex] = useState(0),
		[choice, setChoice] = useState(""),
		[score, setScore] = useState(0);

	const total = deck.length;
	const started = index < total && (index > 0 || !!choice);

	useLayoutEffect(() => {
		onProgress(started);
		return () => onProgress(false);
	}, [started, onProgress]);

	useEffect(() => {
		if (choice) continueButton.current?.focus();
		else if (previousIndex.current !== index) heading.current?.focus();

		previousIndex.current = index;
	}, [choice, index]);

	const next = () => {
		setIndex(index + 1);
		setChoice("");
	};

	const reset = () => {
		setIndex(0);
		setScore(0);
		setChoice("");
		setDeck(createDeck());
		requestAnimationFrame(() => heading.current?.focus());
	};

	if (index >= total)
		return (
			<section className="study-panel">
				<Check className="accent" />
				<h2 ref={heading} tabIndex={-1} aria-describedby={feedbackId}>
					Výsledek testu
				</h2>
				<p id={feedbackId}>
					Správné odpovědi: {score} z {total}
				</p>
				<Button onClick={() => onRestart(reset)}>
					<RotateCcw /> Začít znovu
				</Button>
			</section>
		);

	const q = deck[index];

	return (
		<section className="study-panel">
			<button className="restart-quiz" onClick={() => onRestart(reset)}>
				<RotateCcw size={14} /> Začít znovu
			</button>
			<div className="eyebrow" id={progressId}>
				<span>
					Otázka {index + 1} <span aria-hidden="true">/</span>
					<span className="sr-only">z</span> {total}
				</span>
			</div>
			<Progress
				value={index + 1}
				max={total}
				aria-labelledby={progressId}
				aria-valuetext={`${index + 1} z ${total}`}
			/>
			<h2
				id={promptId}
				ref={heading}
				tabIndex={-1}
				aria-describedby={q.detail ? `${progressId} ${detailId}` : progressId}
			>
				{q.prompt}
			</h2>
			{q.detail && (
				<p id={detailId}>
					{q.definitionGroup ? <strong>{q.detail}</strong> : <MarkedExample text={q.detail} />}
				</p>
			)}
			<div
				className="options"
				role="group"
				aria-labelledby={promptId}
				aria-describedby={q.detail ? detailId : undefined}
			>
				{q.options.map((o, i) => (
					<button
						key={o}
						disabled={!!choice}
						className={choice ? (o === q.correct ? "correct" : o === choice ? "wrong" : "") : ""}
						onClick={() => {
							setChoice(o);
							if (o === q.correct) setScore(score + 1);
						}}
					>
						<b>{"ABCD"[i]}</b>
						{o}
					</button>
				))}
			</div>
			{choice && (
				<div>
					<Alert id={feedbackId}>
						<AlertTitle>
							{choice === q.correct
								? "Správně."
								: "Správná odpověď: " + q.correct.replace(/\.?$/, ".")}
						</AlertTitle>
						{q.explanation && (
							<AlertDescription>
								{" "}
								{q.explanation}
								{q.theory && (
									<>
										{" "}
										<a
											className="text-primary underline"
											href={q.theory.href}
											target="_blank"
											rel="noopener noreferrer"
										>
											Vysvětlení v teorii<span className="sr-only"> (nová karta)</span>
										</a>
									</>
								)}
							</AlertDescription>
						)}
					</Alert>
					<Button ref={continueButton} aria-describedby={feedbackId} onClick={next}>
						{index + 1 === total ? "Zobrazit výsledek" : "Další otázka"}
						<ArrowRight />
					</Button>
				</div>
			)}
		</section>
	);
}
