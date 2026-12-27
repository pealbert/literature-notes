import { ArrowLeft, ArrowUpRight, Bookmark, ChevronDown, ChevronRight, Layers } from "lucide-react";
import { Fragment, use, useEffect, useRef, useState, type ReactNode } from "react";

import { BookNote } from "@/components/BookNote";
import { BookVideos } from "@/components/BookVideos";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import {
	Sheet,
	SheetTrigger,
	SheetContent,
	SheetTitle,
	SheetDescription,
} from "@/components/ui/sheet";
import {
	Table,
	TableHeader,
	TableBody,
	TableCell,
	TableRow,
	TableHead,
} from "@/components/ui/table";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { answers } from "@/constants/answers";
import { buttonVariants } from "@/constants/button";
import { overviews } from "@/constants/reader";
import { bookUrl, loadSections } from "@/lib/books";
import { useReadingSection } from "@/lib/reading-section";
import type { BodyProps, BookSource, ReaderProps } from "@/types";

const references = import.meta.glob<BookSource[]>(
	["@/data/json/*.json", "!@/data/json/index.json"],
	{ eager: true, query: "?references", import: "default" },
);
function inline(text: string): ReactNode {
	return text
		.split(/(\[[^\]]+\]\((?:<[^>]+>|[^)]+)\)|\*\*[^*]+\*\*|\*[^*]+\*|_[^_\n]+_)/g)
		.map((token, i) => {
			const link = token.match(/^\[([^\]]+)\]\(<?(.+?)>?\)$/);

			if (link?.[2].startsWith("/books/"))
				return (
					<a key={i} href={link[2]}>
						{link[1]}
					</a>
				);
			if (link)
				return /^https?:\/\//.test(link[2]) ? (
					<a
						key={i}
						href={link[2]}
						target="_blank"
						rel="noreferrer"
						aria-description="Otevře se na nové kartě."
					>
						{link[1]}
					</a>
				) : (
					<span key={i} title={link[2]}>
						{link[1]} (studijní PDF)
					</span>
				);

			if (token.startsWith("**")) return <strong key={i}>{inline(token.slice(2, -2))}</strong>;
			if (token.startsWith("*") || (token.startsWith("_") && token.endsWith("_")))
				return <em key={i}>{inline(token.slice(1, -1))}</em>;

			return token;
		});
}

function Body({ text, sectionId }: BodyProps) {
	const [main, ...extra] = text.split(/^### /m);
	return (
		<>
			<Blocks text={main.trim()} sectionId={sectionId} />
			{extra.map((part, index) => {
				const cut = part.indexOf("\n");
				const title = part.slice(0, cut);
				return (
					<details key={title} id={sectionId + "-" + (index + 1)}>
						<summary>{inline(title)}</summary>
						<Blocks text={part.slice(cut).trim()} sectionId={sectionId} />
					</details>
				);
			})}
		</>
	);
}

function Blocks({ text, sectionId }: BodyProps) {
	if (!text) return null;
	return text.split(/\n\s*\n/).map((block, i) => {
		const lines = block.split("\n");

		if (block.startsWith("|")) {
			const cells = (row: string) =>
				row
					.slice(1, -1)
					.split("|")
					.map((x) => x.trim());

			return (
				<Table key={i} aria-labelledby={sectionId}>
					<TableHeader>
						<TableRow>
							{cells(lines[0]).map((c) => (
								<TableHead key={c} scope="col">
									{inline(c)}
								</TableHead>
							))}
						</TableRow>
					</TableHeader>
					<TableBody>
						{lines.slice(2).map((row) => (
							<TableRow key={row}>
								{cells(row).map((c, j) =>
									j === 0 ? (
										<TableHead key={j} scope="row">
											{inline(c)}
										</TableHead>
									) : (
										<TableCell key={j}>{inline(c)}</TableCell>
									),
								)}
							</TableRow>
						))}
					</TableBody>
				</Table>
			);
		}

		if (/^(- |\d+\. )/.test(block)) {
			const Tag = block.startsWith("-") ? "ul" : "ol";

			return (
				<Tag key={i}>
					{lines.map((l, j) => (
						<li key={j}>{inline(l.replace(/^(- |\d+\. )/, ""))}</li>
					))}
				</Tag>
			);
		}

		if (block.startsWith(">"))
			return <blockquote key={i}>{inline(block.replace(/^> ?/gm, ""))}</blockquote>;

		return <p key={i}>{inline(block)}</p>;
	});
}

function focusSection(id: string) {
	const heading = document.getElementById(id);
	heading?.focus({ preventScroll: true });
	heading?.scrollIntoView();
}

export function Reader({ book, section, detail, marked, toggle }: ReaderProps) {
	const sections = use(loadSections(book));
	const sources = Object.entries(references).find(([path]) =>
		path.endsWith("/" + book.id + ".json"),
	)?.[1];
	const overview = overviews[book.id];
	const [sheetOpen, setSheetOpen] = useState(false);
	const target = useRef<string | null>(null);
	const { article, current } = useReadingSection(book);
	const contents = (
		<nav aria-label="Obsah rozboru">
			{sections.map((s) => (
				<a
					key={s.id}
					onClick={(event) => {
						if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
						if (sheetOpen) {
							target.current = s.id;
							setSheetOpen(false);
						} else if (section === s.id) {
							focusSection(s.id);
						}
					}}
					href={bookUrl(book, s.id)}
					aria-current={current === s.id ? "location" : undefined}
				>
					{s.title}
				</a>
			))}
		</nav>
	);

	useEffect(() => {
		const block = detail && section ? document.getElementById(section + "-" + detail) : null;
		if (block instanceof HTMLDetailsElement) {
			block.open = true;
			block.querySelector("summary")?.focus({ preventScroll: true });
			block.scrollIntoView();
		} else if (section) focusSection(section);
		else window.scrollTo(0, 0);
	}, [section, detail, book]);

	return (
		<>
			<a className="back" href="/">
				<ArrowLeft size={16} /> Knihovna
			</a>
			<div className="reader-layout">
				<Collapsible className="reader-contents" defaultOpen>
					<CollapsibleTrigger>
						Obsah rozboru <ChevronDown size={17} />
					</CollapsibleTrigger>
					<CollapsibleContent>{contents}</CollapsibleContent>
				</Collapsible>
				<article ref={article} className="reader">
					<header className="reader-title">
						<h1>{book.title}</h1>
						<Tooltip>
							<TooltipTrigger
								render={<Toggle pressed={marked} onPressedChange={toggle} />}
								aria-label={"K zopakování: " + book.title}
								className={buttonVariants({ variant: "outline", size: "icon-lg" })}
							>
								<Bookmark fill={marked ? "currentColor" : "none"} />
							</TooltipTrigger>
							<TooltipContent>
								{marked ? "Odebrat z opakování" : "Přidat k zopakování"}
							</TooltipContent>
						</Tooltip>
					</header>
					<dl className="reader-overview" aria-label="Rychlý přehled">
						<div>
							<dt>Autor</dt>
							<dd>{book.author}</dd>
						</div>
						<div>
							<dt>{overview.dateLabel ?? "První vydání"}</dt>
							<dd>{overview.year}</dd>
						</div>
						<div>
							<dt>Zařazení</dt>
							<dd>{overview.literature}</dd>
						</div>
						<div>
							<dt>Období a směr</dt>
							<dd>{overview.period}</dd>
						</div>
						<div>
							<dt>Literární druh</dt>
							<dd>{book.classification.literaryType}</dd>
						</div>
						<div>
							<dt>Výrazová forma</dt>
							<dd>{book.classification.form}</dd>
						</div>
						<div>
							<dt>Žánr</dt>
							<dd>{overview.genre}</dd>
						</div>
					</dl>
					<p className="lead">{book.summary}</p>
					<Sheet
						open={sheetOpen}
						onOpenChange={(open) => {
							if (open) target.current = null;
							setSheetOpen(open);
						}}
						onOpenChangeComplete={(open) => {
							if (!open && target.current) focusSection(target.current);
						}}
					>
						<SheetTrigger className="mobile-contents">
							Obsah rozboru <ChevronRight size={17} />
						</SheetTrigger>
						<SheetContent
							finalFocus={() => (target.current ? document.getElementById(target.current) : true)}
						>
							<SheetTitle>Obsah rozboru</SheetTitle>
							<SheetDescription>{book.title}</SheetDescription>
							{contents}
						</SheetContent>
					</Sheet>
					{sections.map((s) => (
						<Fragment key={s.id}>
							<h2 id={s.id} tabIndex={-1}>
								{s.title}
							</h2>
							{s.id === "videos" ? (
								<BookVideos key={book.id} book={book} />
							) : (
								<>
									<Body text={s.text} sectionId={s.id} />
									{s.id === "publication" && <BookNote key={book.id} book={book} />}
									{s.id === "exam-preparation" && (
										<>
											<Collapsible className="reader-practice">
												<h3>Otázka k procvičení</h3>
												<p>{inline(book.oralExam.question)}</p>
												<CollapsibleTrigger className={buttonVariants({ size: "lg" })}>
													<span className="grid">
														<span>Ukázat odpověď</span>
														<span>Skrýt odpověď</span>
													</span>
													<ChevronDown aria-hidden="true" />
												</CollapsibleTrigger>
												<a
													className={buttonVariants({ variant: "outline", size: "lg" })}
													href={"/practice/flashcards?book=" + book.id}
												>
													<Layers aria-hidden="true" /> Procvičit na kartičce
												</a>
												<CollapsibleContent keepMounted>
													{inline(answers[book.id])}
												</CollapsibleContent>
											</Collapsible>
											{sources?.length ? (
												<details className="reader-sources">
													<summary>Zdroje a literatura</summary>
													<ul>
														{sources.map(({ href, label }) => (
															<li key={href}>
																<a
																	href={href}
																	target="_blank"
																	rel="noreferrer"
																	aria-description="Otevře se na nové kartě."
																>
																	{label}
																	<ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
																</a>
															</li>
														))}
													</ul>
												</details>
											) : null}
										</>
									)}
								</>
							)}
						</Fragment>
					))}
				</article>
			</div>
		</>
	);
}
