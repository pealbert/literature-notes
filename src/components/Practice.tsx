import { ArrowRight, Check, Shuffle, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { answers } from "@/constants/answers";
import { modes } from "@/constants/practice";
import { books, bookUrl, shuffle } from "@/lib/books";
import { questions } from "@/lib/quiz";
import type { PracticeProps, SessionProps } from "@/types";

export function Practice({ mode, marks }: PracticeProps) {
	const onlyId = useId();
	const [only, setOnly] = useState(false);
	const pool = books.filter((b) => !only || marks.includes(b.id));

	return (
		<>
			<header className="page-heading">
				<h1>Procvičování</h1>
				<p>Ověř si znalosti a vyzkoušej si odpověď nahlas.</p>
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
			<label className="check" htmlFor={onlyId}>
				<input
					id={onlyId}
					type="checkbox"
					checked={only}
					onChange={(e) => setOnly(e.target.checked)}
				/>{" "}
				Pouze knihy k zopakování ({marks.length})
			</label>
			{pool.length ? (
				<Session key={mode + only + pool.length} mode={mode} pool={pool} />
			) : (
				<div className="empty">
					<h2>Zatím tu nejsou žádné knihy.</h2>
					<a href="/">Označit knihy v knihovně →</a>
				</div>
			)}
		</>
	);
}

function Session({ mode, pool }: SessionProps) {
	const progressId = useId();
	const promptId = useId();
	const detailId = useId();
	const feedbackId = useId();
	const heading = useRef<HTMLHeadingElement>(null);
	const answer = useRef<HTMLDivElement>(null);
	const continueButton = useRef<HTMLButtonElement>(null);
	const previousIndex = useRef(0);

	const [deck, setDeck] = useState(() => shuffle(pool)),
		[quiz, setQuiz] = useState(() => questions(pool)),
		[index, setIndex] = useState(0),
		[choice, setChoice] = useState(""),
		[score, setScore] = useState(0),
		[shown, reveal] = useState(false);

	const test = mode === "quiz",
		oral = mode === "oral-exam",
		total = test ? quiz.length : deck.length;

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
		setDeck(shuffle(pool));
		setQuiz(questions(pool));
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

	const b = deck[index],
		q = quiz[index];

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
			{test ? (
				<>
					<h2
						id={promptId}
						ref={heading}
						tabIndex={-1}
						aria-describedby={q.detail ? `${progressId} ${detailId}` : progressId}
					>
						{q.prompt}
					</h2>
					{q.detail && <p id={detailId}>{q.detail}</p>}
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
								{choice === q.correct ? "Správně." : "Správná odpověď: " + q.correct + "."}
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
					<h2 ref={heading} tabIndex={-1} aria-describedby={`${progressId} ${detailId}`}>
						{b.title}
					</h2>
					<p className="muted" id={detailId}>
						{b.author}
					</p>
					{oral && (
						<blockquote>
							{b.oralExam.quote}
							<small>Studijní vydání · str. {b.oralExam.quotePdfPage} PDF</small>
						</blockquote>
					)}
					<h3 id={promptId}>{b.oralExam.question}</h3>
					{shown ? (
						<div
							className="answer"
							ref={answer}
							tabIndex={-1}
							role="group"
							aria-labelledby={feedbackId}
							aria-describedby={feedbackId + "-text"}
						>
							<strong id={feedbackId}>Možná odpověď</strong>
							<p id={feedbackId + "-text"}>{answers[b.id]}</p>
							<a href={bookUrl(b)} aria-label={"Otevřít celý rozbor – " + b.title}>
								Otevřít celý rozbor →
							</a>
						</div>
					) : (
						<Button aria-describedby={promptId} onClick={() => reveal(true)}>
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
