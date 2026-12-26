import { ArrowUpRight, Bookmark, BookOpen, Flower2, Search, Theater, X } from "lucide-react";
import { lazy, Suspense, useId, useLayoutEffect, useRef, useState } from "react";

import { SearchStatus } from "@/components/SearchStatus";
import { Empty, EmptyTitle, EmptyContent } from "@/components/ui/empty";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { actions, coverStyles } from "@/constants/library";
import { books, authors, bookUrl, fold } from "@/lib/books";
import { catalogue, searchCatalogue } from "@/lib/catalogue";
import type { CoverProps, LibraryProps } from "@/types";

const QuickDefinitions = lazy(() => import("@/components/QuickDefinitions"));
const SavedFlashcards = lazy(() => import("@/components/SavedFlashcards"));
const DailyReview = lazy(() => import("@/components/DailyReview"));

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

export function Library({ marks, toggle, saved, stars }: LibraryProps) {
	const searchId = useId();
	const searchInput = useRef<HTMLInputElement>(null);
	const catalogueSection = useRef<HTMLElement>(null);
	const removedIndex = useRef<number | null>(null);
	const [fullIndex, setFullIndex] = useState<Awaited<ReturnType<typeof searchCatalogue>>>();
	const [failed, setFailed] = useState(false);
	function prepareSearch() {
		if (fullIndex) return;
		void searchCatalogue().then(setFullIndex, () => setFailed(true));
	}
	const [query, search] = useState(""),
		[kind, setKind] = useState("Vše");

	useLayoutEffect(() => {
		const index = removedIndex.current;
		const section = catalogueSection.current;
		removedIndex.current = null;
		if (index === null || !section || document.activeElement !== document.body) return;
		const buttons = section.querySelectorAll<HTMLButtonElement>(".bookmark");
		const next =
			buttons[index] ??
			buttons[index - 1] ??
			section.querySelector<HTMLElement>(".empty a, .empty button");
		next?.focus();
	}, [marks]);

	function clearSearch() {
		search("");
		searchInput.current?.focus();
	}

	const needle = fold(query.trim()).replace(/\s+/g, " ");
	const genres = ["Vše", ...new Set(books.map((b) => b.classification.literaryType))];

	const matches = (fullIndex ?? catalogue)
		.filter(
			({ book: b }) =>
				(!saved || marks.includes(b.id)) &&
				(kind === "Vše" || b.classification.literaryType === kind),
		)
		.flatMap(({ book: b, info, sections: entries }) => {
			const sections = needle
				? entries.flatMap((s) => {
						const part = s.parts.findIndex((text) => text.includes(needle));
						return part < 0
							? []
							: [{ ...s, href: bookUrl(b, s.id) + (part ? "?detail=" + part : "") }];
					})
				: [];
			if (needle && !info.includes(needle) && !sections.length) return [];

			sections.sort((a, c) => Number(c.id === "characters") - Number(a.id === "characters"));

			return [{ b, sections }];
		});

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
				<>
					<header className="page-heading">
						<h1>K zopakování</h1>
						<p>Připomeň si základní pojmy a vrať se k označeným kartičkám a uloženým dílům.</p>
					</header>
					<Suspense fallback={<Skeleton className="mb-6 h-28" />}>
						<DailyReview marks={marks} starred={stars.ids} />
					</Suspense>
					<Suspense fallback={<Skeleton className="mb-6 h-7 w-48" />}>
						<QuickDefinitions defaultOpen={!marks.length && !stars.ids.size} />
					</Suspense>
					<Suspense fallback={<Skeleton className="mb-6 h-7 w-56" />}>
						<SavedFlashcards {...stars} />
					</Suspense>
				</>
			)}
			<section ref={catalogueSection}>
				<div className="catalog-heading">
					<h2>{saved ? "Uložená díla" : "Katalog děl"}</h2>
					<span className="count" aria-hidden="true">
						{matches.length}
					</span>
				</div>
				{needle && !fullIndex ? (
					<p role="status">
						{failed ? "Rozbory se nepodařilo načíst. Hledám jen v přehledech." : "Načítám rozbory…"}
					</p>
				) : (
					<SearchStatus label="Počet nalezených děl" count={matches.length} />
				)}
				<search>
					<InputGroup>
						<InputGroupAddon>
							<Search size={18} />
						</InputGroupAddon>
						<label className="sr-only" htmlFor={searchId}>
							{saved ? "Hledat v uložených dílech" : "Hledat v rozborech"}
						</label>
						<span id={searchId + "-hint"} hidden>
							Zadej název díla, autora nebo pojem. Diakritiku můžeš vynechat.
						</span>
						<InputGroupInput
							id={searchId}
							ref={searchInput}
							aria-describedby={searchId + "-hint"}
							placeholder="Hledat dílo, autora nebo pojem v rozborech…"
							value={query}
							onFocus={prepareSearch}
							onChange={(e) => {
								prepareSearch();
								search(e.target.value);
							}}
						/>
						{query && (
							<InputGroupButton aria-label="Vymazat hledání" onClick={clearSearch}>
								<X size={16} />
							</InputGroupButton>
						)}
					</InputGroup>
				</search>
				<ToggleGroup
					aria-label="Literární druh"
					value={[kind]}
					onValueChange={([next]) => {
						if (next) setKind(next);
					}}
				>
					{genres.map((g) => (
						<ToggleGroupItem key={g} value={g}>
							{g === "Vše" ? "Všechna díla" : g}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<div className="book-grid">
					{matches.map(({ b, sections }, index) => (
						<article className="book-card" key={b.id}>
							<a href={bookUrl(b)} className="book-link">
								<Cover b={b} />
								<div>
									<small>{b.classification.literaryType}</small>
									<h3>{b.title}</h3>
									<span>{b.author}</span>
								</div>
							</a>
							<Tooltip>
								<TooltipTrigger
									render={
										<Toggle
											pressed={marks.includes(b.id)}
											onPressedChange={() => {
												if (saved) removedIndex.current = index;
												toggle(b.id);
											}}
										/>
									}
									aria-label={"K zopakování: " + b.title}
									className="bookmark"
								>
									<Bookmark size={17} fill={marks.includes(b.id) ? "currentColor" : "none"} />
								</TooltipTrigger>
								<TooltipContent>
									{marks.includes(b.id) ? "Odebrat z opakování" : "Přidat k zopakování"}
								</TooltipContent>
							</Tooltip>
							{sections.length > 0 && (
								<div className="hit-links">
									{sections.map((s) => (
										<a key={s.id} href={s.href} aria-label={`${s.title} – ${b.title}`}>
											{s.title} ↗
										</a>
									))}
								</div>
							)}
						</article>
					))}
				</div>
				{!matches.length && (!needle || fullIndex || failed) && (
					<Empty>
						<EmptyTitle>
							<BookOpen />
							<h3>
								{saved && !marks.length
									? "Zatím nemáš označené žádné dílo."
									: "Žádné dílo neodpovídá výběru."}
							</h3>
						</EmptyTitle>
						<EmptyContent>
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
						</EmptyContent>
					</Empty>
				)}
			</section>
		</>
	);
}
