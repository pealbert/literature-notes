import { ArrowRight, Check, Shuffle, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { Button } from "@/components/ui/button";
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
	const topic = mode === "oral-exam" ? "books" : selectedTopic;
	const pool = topic === "books" && only ? books.filter((b) => marks.includes(b.id)) : books;
	const lengths = quizLengths.filter(
		(length) => topic !== "books" || length === "all" || length <= pool.length,
	);
	const quizLength = lengths.includes(selectedLength) ? selectedLength : "all";
	const lengthIndex = lengths.indexOf(quizLength);
	const lastIndex = lengths.length - 1;
	const progress = lastIndex ? (lengthIndex / lastIndex) * 100 : 0;
	const lengthLabel = quizLength === "all" ? "Všechny" : String(quizLength);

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
					<div className="filterbar" role="group" aria-label="Téma procvičování">
						{topics.map(({ id, label }) => (
							<button key={id} aria-pressed={topic === id} onClick={() => setTopic(id)}>
								{label}
							</button>
						))}
					</div>
					{mode === "quiz" && (
						<div className="quiz-length">
							<label htmlFor={lengthId}>Počet otázek</label>
							<span className="slider">
								<span
									className="slider-track"
									aria-hidden="true"
									style={{ backgroundSize: `${progress}% 100%` }}
								>
									{lengths.map((length) => (
										<span key={length} />
									))}
								</span>
								<input
									id={lengthId}
									type="range"
									min={0}
									max={lastIndex}
									value={lengthIndex}
									aria-valuetext={lengthLabel}
									aria-describedby={lengthId + "-value"}
									disabled={lastIndex === 0}
									onChange={(e) => setLength(lengths[e.currentTarget.valueAsNumber])}
								/>
							</span>
							<output id={lengthId + "-value"} htmlFor={lengthId}>
								{lengthLabel}
							</output>
						</div>
					)}
				</div>
			)}
			{topic === "books" && (
				<label className="check" htmlFor={onlyId}>
					<input
						id={onlyId}
						type="checkbox"
						checked={only}
						onChange={(e) => setOnly(e.target.checked)}
					/>{" "}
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
				/>
			) : (
				<div className="empty">
					<h2>Zatím tu nejsou žádné knihy.</h2>
					<a href="/">Označit knihy v knihovně →</a>
				</div>
			)}
		</>
	);
}

function Session({ mode, topic, quizLength, pool }: SessionProps) {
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
			<div className="eyebrow" id={progressId}>
				<span>
					{test ? "Otázka" : oral ? "Vylosovaná kniha" : "Kartička"} {index + 1}{" "}
					<span aria-hidden="true">/</span>
					<span className="sr-only">z</span> {total}
				</span>
			</div>
			<div className="track" aria-hidden="true">
				<span style={{ width: ((index + 1) / total) * 100 + "%" }} />
			</div>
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
							<p id={feedbackId}>
								<strong>
									{choice === q.correct ? "Správně." : "Správná odpověď: " + q.correct + "."}
								</strong>
								{q.explanation && " " + q.explanation}
							</p>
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
