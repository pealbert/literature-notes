import { ArrowRight, Check, Shuffle, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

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
import { modes, quizLengths, topics } from "@/constants/practice";
import { books, bookUrl } from "@/lib/books";
import { flashcards, questions } from "@/lib/quiz";
import type { PracticeProps, PracticeTopic, QuizLength, SessionProps } from "@/types";

export function Practice({ mode, marks }: PracticeProps) {
	const onlyId = useId();
	const lengthId = useId();
	const [only, setOnly] = useState(false);
	const [selectedTopic, setTopic] = useState<PracticeTopic>("all");
	const [selectedLength, setLength] = useState<QuizLength>(quizLengths[0]);
	const [previewIndex, setPreviewIndex] = useState<number | null>(null);
	const [started, setStarted] = useState(false);
	const [pending, setPending] = useState<(() => void) | null>(null);
	const topic = mode === "oral-exam" ? "books" : selectedTopic;
	const pool = topic === "books" && only ? books.filter((b) => marks.includes(b.id)) : books;
	const lengths = quizLengths.filter(
		(length) => topic !== "books" || length === "all" || length <= pool.length,
	);
	const quizLength = lengths.includes(selectedLength) ? selectedLength : "all";
	const lengthIndex = lengths.indexOf(quizLength);
	const lastIndex = lengths.length - 1;
	const displayedLength = lengths[previewIndex ?? lengthIndex] ?? quizLength;
	const lengthLabel = displayedLength === "all" ? "Všechny" : String(displayedLength);

	function requestRestart(action: () => void) {
		if (started) setPending(() => action);
		else action();
	}

	return (
		<>
			<header className="page-heading">
				<h1>Procvičování</h1>
				<p>Procvič si četbu a literární teorii nebo si vyzkoušej odpověď nahlas.</p>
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
			{mode !== "oral-exam" && (
				<div className="practice-controls">
					<ToggleGroup
						aria-label="Téma procvičování"
						value={[topic]}
						onValueChange={([next]) => {
							if (next && next !== topic) requestRestart(() => setTopic(next));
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
			)}
			{topic === "books" && (
				<label className="check" htmlFor={onlyId}>
					<Checkbox
						id={onlyId}
						checked={only}
						onCheckedChange={(checked) => requestRestart(() => setOnly(checked))}
					/>
					Pouze knihy k zopakování ({marks.length})
				</label>
			)}
			{topic !== "books" || pool.length ? (
				<Session
					key={[mode, topic, only, pool.length, quizLength].join("-")}
					mode={mode}
					topic={topic}
					quizLength={quizLength}
					pool={pool}
					onProgress={setStarted}
					onRestart={requestRestart}
				/>
			) : (
				<Empty>
					<EmptyTitle>
						<h2>Zatím tu nejsou žádné knihy.</h2>
					</EmptyTitle>
					<EmptyContent>
						<a href="/">Označit knihy v knihovně →</a>
					</EmptyContent>
				</Empty>
			)}
			<AlertDialog
				open={pending !== null}
				onOpenChange={(open) => {
					if (!open) setPending(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogTitle>Začít test znovu?</AlertDialogTitle>
					<AlertDialogDescription>
						Přijdeš o dosavadní odpovědi i skóre v tomto testu.
					</AlertDialogDescription>
					<div className="mt-6 flex flex-wrap justify-end gap-2">
						<AlertDialogCancel>Pokračovat v testu</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								pending?.();
								setPending(null);
							}}
						>
							Začít znovu
						</AlertDialogAction>
					</div>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

function Session({ mode, topic, quizLength, pool, onProgress, onRestart }: SessionProps) {
	const progressId = useId();
	const promptId = useId();
	const detailId = useId();
	const feedbackId = useId();
	const heading = useRef<HTMLHeadingElement>(null);
	const answer = useRef<HTMLDivElement>(null);
	const continueButton = useRef<HTMLButtonElement>(null);
	const previousIndex = useRef(0);

	const test = mode === "quiz";
	const oral = mode === "oral-exam";
	const createDeck = () => (test ? questions(pool, topic, quizLength) : flashcards(pool, topic));
	const [deck, setDeck] = useState(createDeck),
		[index, setIndex] = useState(0),
		[choice, setChoice] = useState(""),
		[score, setScore] = useState(0),
		[shown, reveal] = useState(false);

	const total = deck.length;
	const started = test && index < total && (index > 0 || !!choice);

	useEffect(() => {
		onProgress(started);
		return () => onProgress(false);
	}, [started, onProgress]);

	useEffect(() => {
		if (choice) continueButton.current?.focus();
		else if (shown) answer.current?.focus();
		else if (previousIndex.current !== index) heading.current?.focus();

		previousIndex.current = index;
	}, [choice, shown, index]);

	const next = () => {
		setIndex(index + 1);
		setChoice("");
		reveal(false);
	};

	const reset = () => {
		setIndex(0);
		setScore(0);
		setChoice("");
		reveal(false);
		setDeck(createDeck());
		requestAnimationFrame(() => heading.current?.focus());
	};

	if (index >= total)
		return (
			<section className="study-panel">
				<Check className="accent" />
				<h2 ref={heading} tabIndex={-1} aria-describedby={feedbackId}>
					{test ? "Výsledek testu" : "Procvičování dokončeno"}
				</h2>
				<p id={feedbackId}>
					{test ? "Správné odpovědi: " + score + " z " + total : "Prošel jsi celý vybraný seznam."}
				</p>
				<Button onClick={reset}>
					<RotateCcw /> Začít znovu
				</Button>
			</section>
		);

	const q = deck[index];
	const book = "book" in q ? q.book : undefined;

	return (
		<section className="study-panel">
			{test && (
				<button className="restart-quiz" onClick={() => onRestart(reset)}>
					<RotateCcw size={14} /> Začít znovu
				</button>
			)}
			<div className="eyebrow" id={progressId}>
				<span>
					{test ? "Otázka" : oral ? "Vylosovaná kniha" : "Kartička"} {index + 1}{" "}
					<span aria-hidden="true">/</span>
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
				<p id={detailId} className={book ? "muted" : undefined}>
					<MarkedExample text={q.detail} />
				</p>
			)}
			{"options" in q ? (
				<>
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
								className={
									choice ? (o === q.correct ? "correct" : o === choice ? "wrong" : "") : ""
								}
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
									{choice === q.correct ? "Správně." : "Správná odpověď: " + q.correct + "."}
								</AlertTitle>
								{q.explanation && <AlertDescription> {q.explanation}</AlertDescription>}
							</Alert>
							<Button ref={continueButton} aria-describedby={feedbackId} onClick={next}>
								{index + 1 === total ? "Zobrazit výsledek" : "Další otázka"}
								<ArrowRight />
							</Button>
						</div>
					)}
				</>
			) : (
				<>
					{oral && book && (
						<blockquote>
							{book.oralExam.quote}
							<small>Studijní vydání · str. {book.oralExam.quotePdfPage} PDF</small>
						</blockquote>
					)}
					{book && <h3 id={promptId + "-book"}>{book.oralExam.question}</h3>}
					{shown ? (
						<div
							className="answer"
							ref={answer}
							tabIndex={-1}
							role="group"
							aria-labelledby={feedbackId}
							aria-describedby={feedbackId + "-text"}
						>
							<strong id={feedbackId}>{book ? "Možná odpověď" : q.correct}</strong>
							<p id={feedbackId + "-text"}>{book ? q.correct : q.explanation}</p>
							{book && (
								<a href={bookUrl(book)} aria-label={"Otevřít celý rozbor – " + book.title}>
									Otevřít celý rozbor →
								</a>
							)}
						</div>
					) : (
						<Button
							aria-describedby={book ? promptId + "-book" : detailId}
							onClick={() => reveal(true)}
						>
							Odkrýt odpověď
						</Button>
					)}
					<Button variant="outline" onClick={next}>
						{oral ? <Shuffle /> : <ArrowRight />}
						{index + 1 === total ? "Dokončit" : oral ? "Losovat další knihu" : "Další kartička"}
					</Button>
				</>
			)}
		</section>
	);
}
