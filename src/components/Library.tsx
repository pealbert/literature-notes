import {
	Bookmark,
	Search,
	X,
	ArrowUpRight,
	Layers,
	Mic,
	Table2,
	BookOpen,
	Flower2,
	Feather,
	Theater,
	MoonStar,
	Compass,
	Waves,
	Sun,
	Leaf,
} from "lucide-react";
import { useState } from "react";

import { books, authors, bookUrl, fold, type Book } from "../lib/books";

const illustrations = [Theater, Flower2, Feather, Leaf, Compass, MoonStar, Waves, Sun];
const colors = ["ochre", "rose", "indigo", "leaf", "sienna", "teal", "ink", "sand"];
function Cover({ b }: { b: Book }) {
	const i = books.indexOf(b) % 8,
		Icon = illustrations[i];
	return (
		<div className={"cover " + colors[i]} aria-hidden="true">
			<div className="cover-frame">
				<Icon strokeWidth={1.2} />
				<span>{b.author.split(" ").at(-1)}</span>
			</div>
		</div>
	);
}
function Hero() {
	return (
		<section className="hero">
			<div className="hero-copy">
				<div className="eyebrow">
					<span className="line" /> ČESKÝ JAZYK A LITERATURA
				</div>
				<h1>Maturitní knihovna</h1>
				<p>Rozbory děl a procvičování k ústní maturitě.</p>
				<div className="hero-count">
					<BookOpen size={16} /> {books.length} děl <i /> {authors.length} autorů
				</div>
			</div>
			<div className="hero-art" aria-hidden="true">
				<div className="orbit" />
				<div className="poster poster-a">
					<small>K. J. ERBEN</small>
					<Flower2 />
					<b>Kytice</b>
				</div>
				<div className="poster poster-b">
					<small>W. SHAKESPEARE</small>
					<Theater />
					<b>Hamlet</b>
				</div>
				<div className="poster poster-c">
					<small>KAREL ČAPEK</small>
					<span className="sunprint" />
					<b>R.U.R.</b>
				</div>
			</div>
		</section>
	);
}
const actions = [
	{
		href: "#/cviceni/test",
		title: "Rychlý test",
		text: "Otázky s výběrem A–D",
		Icon: Layers,
		color: "teal",
	},
	{
		href: "#/cviceni/los",
		title: "Ústní zkouška",
		text: "Losování díla a ukázka",
		Icon: Mic,
		color: "purple",
	},
	{
		href: "#/tabulky",
		title: "Rychlé tabulky",
		text: "Díla a autoři vedle sebe",
		Icon: Table2,
		color: "amber",
	},
];
export function Library({
	marks,
	toggle,
	saved,
}: {
	marks: string[];
	toggle: (id: string) => void;
	saved: boolean;
}) {
	const [query, search] = useState(""),
		[kind, setKind] = useState("Vše");
	const needle = fold(query.trim());
	const genres = ["Vše", ...new Set(books.map((b) => b.classification.literaryType))];
	const matches = books
		.filter(
			(b) =>
				(!saved || marks.includes(b.id)) &&
				(kind === "Vše" || b.classification.literaryType === kind),
		)
		.map((b) => {
			const sections = needle
				? b.sections.filter((s) => fold(s.title + " " + s.text).includes(needle))
				: [];
			sections.sort(
				(a, c) => Number(c.id.startsWith("postavy")) - Number(a.id.startsWith("postavy")),
			);
			return { b, sections };
		})
		.filter(
			({ b, sections }) =>
				!needle ||
				fold([b.title, b.author, b.summary, b.category].join(" ")).includes(needle) ||
				sections.length,
		);
	return (
		<>
			{!saved ? (
				<>
					<Hero />
					<div className="actions">
						{actions.map(({ href, title, text, Icon, color }) => (
							<a href={href} key={href}>
								<span className={"action-icon " + color}>
									<Icon size={21} />
								</span>
								<div>
									<strong>{title}</strong>
									<small>{text}</small>
								</div>
								<ArrowUpRight size={16} />
							</a>
						))}
					</div>
				</>
			) : (
				<header className="page-heading">
					<h1>K zopakování</h1>
					<p>Knihy označené záložkou pro další přípravu.</p>
				</header>
			)}
			<section>
				<div className="catalog-heading">
					<h2>{saved ? "Uložená díla" : "Katalog děl"}</h2>
					<span className="count">{matches.length}</span>
				</div>
				<div className="searchbox">
					<Search size={18} />
					<input
						aria-label="Hledat v rozborech"
						placeholder="Hledat dílo, autora nebo pojem v rozborech…"
						value={query}
						onChange={(e) => search(e.target.value)}
					/>
					{query && (
						<button aria-label="Vymazat hledání" onClick={() => search("")}>
							<X size={16} />
						</button>
					)}
				</div>
				<div className="filterbar">
					{genres.map((g) => (
						<button key={g} aria-pressed={kind === g} onClick={() => setKind(g)}>
							{g === "Vše" ? "Všechna díla" : g}
						</button>
					))}
				</div>
				<div className="book-grid">
					{matches.map(({ b, sections }) => (
						<article className="book-card" key={b.id}>
							<a href={bookUrl(b)} className="book-link">
								<Cover b={b} />
								<div>
									<small>{b.classification.literaryType}</small>
									<h3>{b.title}</h3>
									<span>{b.author}</span>
								</div>
							</a>
							<button
								aria-pressed={marks.includes(b.id)}
								aria-label={"K zopakování: " + b.title}
								title="K zopakování"
								className="bookmark"
								onClick={() => toggle(b.id)}
							>
								<Bookmark size={17} fill={marks.includes(b.id) ? "currentColor" : "none"} />
							</button>
							{sections.length > 0 && (
								<div className="hit-links">
									{sections.map((s) => (
										<a key={s.id} href={bookUrl(b, s.id)}>
											{s.title} ↗
										</a>
									))}
								</div>
							)}
						</article>
					))}
				</div>
				{!matches.length && (
					<div className="empty">
						<BookOpen />
						<h3>
							{saved && !marks.length
								? "Zatím nemáš označené žádné dílo."
								: "Žádné dílo neodpovídá výběru."}
						</h3>
						{saved && !marks.length ? (
							<a href="#/">Přejít do knihovny →</a>
						) : (
							<button
								onClick={() => {
									search("");
									setKind("Vše");
								}}
							>
								Zrušit filtry
							</button>
						)}
					</div>
				)}
			</section>
		</>
	);
}
