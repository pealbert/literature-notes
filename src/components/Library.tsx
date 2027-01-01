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
import { books, authors, bookUrl, normalizeSearchPhrase } from "@/lib/books";
import { catalogue, filterCatalogue, searchCatalogue } from "@/lib/catalogue";
import type { CoverProps, LibraryProps } from "@/types";

const SavedFlashcards = lazy(() => import("@/components/SavedFlashcards"));
const DailyReview = lazy(() => import("@/components/DailyReview"));

const literaryTypes = ["Vše", ...new Set(books.map((book) => book.classification.literaryType))];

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
	const [query, setQuery] = useState("");
	const [kind, setKind] = useState("Vše");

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

	function prepareSearch() {
		if (fullIndex) return;
		void searchCatalogue().then(setFullIndex, () => setFailed(true));
	}

	function clearSearch() {
		setQuery("");
		searchInput.current?.focus();
	}

	const needle = normalizeSearchPhrase(query);
	const matches = filterCatalogue(fullIndex ?? catalogue, needle, kind, saved ? marks : undefined);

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
						<p>Zopakuj si dnešní otázky a vrať se k označeným kartičkám a uloženým dílům.</p>
					</header>
					<Suspense fallback={<Skeleton className="mb-6 h-28" />}>
						<DailyReview marks={marks} starred={stars.ids} />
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
								setQuery(e.target.value);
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
					{literaryTypes.map((type) => (
						<ToggleGroupItem key={type} value={type}>
							{type === "Vše" ? "Všechna díla" : type}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<div className="book-grid">
					{matches.map(({ book, sections }, index) => {
						const marked = marks.includes(book.id);
						return (
							<article className="book-card" key={book.id}>
								<a href={bookUrl(book)} className="book-link">
									<Cover b={book} />
									<div>
										<small>{book.classification.literaryType}</small>
										<h3>{book.title}</h3>
										<span>{book.author}</span>
									</div>
								</a>
								<Tooltip>
									<TooltipTrigger
										render={
											<Toggle
												pressed={marked}
												onPressedChange={() => {
													if (saved) removedIndex.current = index;
													toggle(book.id);
												}}
											/>
										}
										aria-label={"K zopakování: " + book.title}
										className="bookmark"
									>
										<Bookmark size={17} fill={marked ? "currentColor" : "none"} />
									</TooltipTrigger>
									<TooltipContent>
										{marked ? "Odebrat z opakování" : "Přidat k zopakování"}
									</TooltipContent>
								</Tooltip>
								{sections.length > 0 && (
									<div className="hit-links">
										{sections.map((section) => (
											<a
												key={section.id}
												href={section.href}
												aria-label={`${section.title} – ${book.title}`}
											>
												{section.title} ↗
											</a>
										))}
									</div>
								)}
							</article>
						);
					})}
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
