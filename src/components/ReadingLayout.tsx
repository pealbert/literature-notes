import { ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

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
import { useReadingSection } from "@/lib/reading-section";
import type { BodyProps, ReadingLayoutProps } from "@/types";

export function inline(text: string): ReactNode {
	return text
		.split(/(\[[^\]]+\]\((?:<[^>]+>|[^)]+)\)|\*\*[^*]+\*\*|\*[^*]+\*|_[^_\n]+_)/g)
		.map((token, i) => {
			const link = token.match(/^\[([^\]]+)\]\(<?(.+?)>?\)$/);

			if (link && /^\/(books|theory|tables)(?:[/?]|$)/.test(link[2]))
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

export function Body({ text, sectionId }: BodyProps) {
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

			const headers = cells(lines[0]);
			return (
				<Table key={i} aria-labelledby={sectionId}>
					<TableHeader>
						<TableRow>
							{headers.map((c) => (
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
										<TableCell key={j} data-label={headers[j]}>
											{inline(c)}
										</TableCell>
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

export function ReadingLayout({
	sections,
	section,
	detail,
	basePath,
	title,
	intro,
	children,
	theory = false,
}: ReadingLayoutProps) {
	const label = theory ? "Obsah kapitoly" : "Obsah rozboru";
	const [sheetOpen, setSheetOpen] = useState(false);
	const target = useRef<string | null>(null);
	const { article, current } = useReadingSection(sections);
	const sidebar = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const panel = sidebar.current;
		const link = panel?.querySelector("a[aria-current]");
		if (!panel || !link || !panel.clientHeight) return;
		const bounds = panel.getBoundingClientRect();
		const row = link.getBoundingClientRect();
		if (row.top < bounds.top || row.bottom > bounds.bottom)
			panel.scrollTop += row.top - bounds.top - (panel.clientHeight - row.height) / 2;
	}, [current, sheetOpen]);

	const contents = (
		<nav aria-label={label}>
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
					href={basePath + "/" + s.id}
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
	}, [section, detail, sections]);

	return (
		<>
			<a className="back" href={theory ? "/theory" : "/"}>
				<ArrowLeft size={16} /> {theory ? "Teorie" : "Knihovna"}
			</a>
			<div className="reader-layout">
				<Collapsible ref={sidebar} className="reader-contents" defaultOpen>
					<CollapsibleTrigger>
						{label} <ChevronDown size={17} />
					</CollapsibleTrigger>
					<CollapsibleContent>{contents}</CollapsibleContent>
				</Collapsible>
				<article ref={article} className={theory ? "reader theory-reader" : "reader"}>
					{intro}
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
							{label} <ChevronRight size={17} />
						</SheetTrigger>
						<SheetContent
							finalFocus={() => (target.current ? document.getElementById(target.current) : true)}
						>
							<SheetTitle>{label}</SheetTitle>
							<SheetDescription>{title}</SheetDescription>
							{contents}
						</SheetContent>
					</Sheet>
					{children}
				</article>
			</div>
		</>
	);
}
