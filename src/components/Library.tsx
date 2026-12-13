import { ArrowUpRight, Bookmark, BookOpen, Flower2, Search, Theater, X } from "lucide-react";
import { useId, useRef, useState } from "react";

import { SearchStatus } from "@/components/SearchStatus";
import { actions, coverStyles } from "@/constants/library";
import { books, authors, bookUrl, fold } from "@/lib/books";
import type { CoverProps, LibraryProps } from "@/types";

function Cover({ b }: CoverProps) {
	const { Icon, color } = coverStyles[books.indexOf(b) % coverStyles.length];

	return (
		<div className={"cover " + color} aria-hidden="true">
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
				<div className="eyebrow">ČESKÝ JAZYK A LITERATURA</div>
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

export function Library({ marks, toggle, saved }: LibraryProps) {
	const searchId = useId();
	const searchInput = useRef<HTMLInputElement>(null);
	const [query, search] = useState(""),
		[kind, setKind] = useState("Vše");

	function clearSearch() {
		search("");
		searchInput.current?.focus();
	}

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
					<span className="count" aria-hidden="true">
						{matches.length}
					</span>
				</div>
				<SearchStatus label="Počet nalezených děl" count={matches.length} />
				<search className="searchbox">
					<Search size={18} />
					<label className="sr-only" htmlFor={searchId}>
						{saved ? "Hledat v uložených dílech" : "Hledat v rozborech"}
					</label>
					<span id={searchId + "-hint"} hidden>
						Zadej název díla, autora nebo pojem. Diakritiku můžeš vynechat.
					</span>
					<input
						id={searchId}
						ref={searchInput}
						aria-describedby={searchId + "-hint"}
						placeholder="Hledat dílo, autora nebo pojem v rozborech…"
						value={query}
						onChange={(e) => search(e.target.value)}
					/>
					{query && (
						<button aria-label="Vymazat hledání" onClick={clearSearch}>
							<X size={16} />
						</button>
					)}
				</search>
				<div className="filterbar" role="group" aria-label="Literární druh">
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
										<a key={s.id} href={bookUrl(b, s.id)} aria-label={`${s.title} – ${b.title}`}>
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
							<a href="/">Přejít do knihovny →</a>
						) : (
							<button
								onClick={() => {
									clearSearch();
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
