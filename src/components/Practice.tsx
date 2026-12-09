import { ArrowRight, Check, Shuffle, Layers, ListChecks, Mic, RotateCcw } from "lucide-react";
import { useState } from "react";

import { answers } from "../lib/answers";
import { books, bookUrl, shuffle, type Book } from "../lib/books";
import { questions } from "../lib/quiz";
import { Button } from "./ui/button";
type Mode = "test" | "karty" | "los";
const modes = [
	{ id: "test", label: "Rychlý test", icon: ListChecks },
	{ id: "karty", label: "Kartičky", icon: Layers },
	{ id: "los", label: "Ústní zkouška", icon: Mic },
] as const;
export function Practice({ mode, marks }: { mode: Mode; marks: string[] }) {
	const [only, setOnly] = useState(false);
	const pool = books.filter((b) => !only || marks.includes(b.id));
	return (
		<>
			<header className="page-heading">
				<h1>Procvičování</h1>
				<p>Ověř si znalosti a vyzkoušej si odpověď nahlas.</p>
			</header>
			<nav className="tabs">
				{modes.map((m) => (
					<a
						key={m.id}
						href={"#/cviceni/" + m.id}
						aria-current={mode === m.id ? "page" : undefined}
					>
						<m.icon size={16} />
						{m.label}
					</a>
				))}
			</nav>
			<label className="check">
				<input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Pouze
				knihy k zopakování ({marks.length})
			</label>
			{pool.length ? (
				<Session key={mode + only + pool.length} mode={mode} pool={pool} />
			) : (
				<div className="empty">
					<h2>Zatím tu nejsou žádné knihy.</h2>
					<a href="#/">Označit knihy v knihovně →</a>
				</div>
			)}
		</>
	);
}
function Session({ mode, pool }: { mode: Mode; pool: Book[] }) {
	const [deck, setDeck] = useState(() => shuffle(pool)),
		[quiz, setQuiz] = useState(() => questions(pool)),
		[index, setIndex] = useState(0),
		[choice, setChoice] = useState(""),
		[score, setScore] = useState(0),
		[shown, reveal] = useState(false);
	const test = mode === "test",
		oral = mode === "los",
		total = test ? quiz.length : deck.length;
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
				<h2>{test ? "Výsledek testu" : "Procvičování dokončeno"}</h2>
				<p>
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
			<div className="eyebrow">
				{test ? "Otázka" : oral ? "Vylosovaná kniha" : "Kartička"} {index + 1} / {total}
			</div>
			<div className="track">
				<span style={{ width: ((index + 1) / total) * 100 + "%" }} />
			</div>
			{test ? (
				<>
					<h2>{q.prompt}</h2>
					{q.detail && <p>{q.detail}</p>}
					<div className="options">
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
						<div role="status">
							<p>{choice === q.correct ? "Správně." : "Správná odpověď: " + q.correct + "."}</p>
							<Button onClick={next}>
								{index + 1 === total ? "Zobrazit výsledek" : "Další otázka"}
								<ArrowRight />
							</Button>
						</div>
					)}
				</>
			) : (
				<>
					<h2>{b.title}</h2>
					<p className="muted">{b.author}</p>
					{oral && (
						<blockquote>
							{b.oralExam.quote}
							<small>Studijní vydání · str. {b.oralExam.quotePdfPage} PDF</small>
						</blockquote>
					)}
					<h3>{b.oralExam.question}</h3>
					{shown ? (
						<div className="answer">
							<strong>Možná odpověď</strong>
							<p>{answers[b.id]}</p>
							<a href={bookUrl(b)}>Otevřít celý rozbor →</a>
						</div>
					) : (
						<Button onClick={() => reveal(true)}>Odkrýt odpověď</Button>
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
