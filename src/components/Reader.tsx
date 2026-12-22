import { ArrowLeft, Bookmark, ChevronDown, ChevronRight } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";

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
import { buttonVariants } from "@/constants/button";
import { overviews } from "@/constants/reader";
import { bookUrl } from "@/lib/books";
import { useReadingSection } from "@/lib/reading-section";
import type { BodyProps, ReaderProps } from "@/types";

function inline(text: string) {
	return text
		.split(/(\[[^\]]+\]\((?:<[^>]+>|[^)]+)\)|\*\*[^*]+\*\*|\*[^*]+\*|_[^_\n]+_)/g)
		.map((token, i) => {
			const link = token.match(/^\[([^\]]+)\]\(<?(.+?)>?\)$/);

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

			if (token.startsWith("**")) return <strong key={i}>{token.slice(2, -2)}</strong>;
			if (token.startsWith("*") || (token.startsWith("_") && token.endsWith("_")))
				return <em key={i}>{token.slice(1, -1)}</em>;

			return token;
		});
}

function Body({ text, sectionId }: BodyProps) {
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
		if (block.startsWith("### ")) return <h3 key={i}>{inline(block.slice(4))}</h3>;

		return <p key={i}>{inline(block)}</p>;
	});
}

function focusSection(id: string) {
	const heading = document.getElementById(id);
	heading?.focus({ preventScroll: true });
	heading?.scrollIntoView();
}

export function Reader({ book, section, marked, toggle }: ReaderProps) {
	const overview = overviews[book.id];
	const [sheetOpen, setSheetOpen] = useState(false);
	const target = useRef<string | null>(null);
	const { article, current } = useReadingSection(book);
	const contents = (
		<nav aria-label="Obsah rozboru">
			{book.sections.map((s) => (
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
		if (section) focusSection(section);
		else window.scrollTo(0, 0);
	}, [section, book]);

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
					{book.sections.map((s) => (
						<Fragment key={s.id}>
							<h2 id={s.id} tabIndex={-1}>
								{s.title}
							</h2>
							{s.id === "videos" ? (
								<BookVideos key={book.id} book={book} />
							) : (
								<Body text={s.text} sectionId={s.id} />
							)}
						</Fragment>
					))}
				</article>
			</div>
		</>
	);
}
