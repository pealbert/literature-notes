import { ArrowLeft, Bookmark, List } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";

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
import { buttonVariants } from "@/constants/button";
import { bookUrl } from "@/lib/books";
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

export function Reader({ book, section, marked, toggle }: ReaderProps) {
	const [sheetOpen, setSheetOpen] = useState(false);
	const target = useRef<string | null>(null);
	const contents = (
		<nav aria-label="Obsah rozboru">
			{book.sections.map((s) => (
				<a
					key={s.id}
					onClick={(event) => {
						if (!sheetOpen || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
							return;
						target.current = s.id;
						setSheetOpen(false);
					}}
					href={bookUrl(book, s.id)}
					aria-current={section === s.id ? "location" : undefined}
				>
					{s.title}
				</a>
			))}
		</nav>
	);

	useEffect(() => {
		const heading = section ? document.getElementById(section) : null;

		if (heading) {
			heading.focus({ preventScroll: true });
			heading.scrollIntoView();
		} else window.scrollTo(0, 0);
	}, [section, book]);

	return (
		<>
			<a className="back" href="/">
				<ArrowLeft size={16} /> Knihovna
			</a>
			<article className="reader">
				<div className="eyebrow">
					{book.classification.literaryType} · {book.author}
				</div>
				<h1>{book.title}</h1>
				<p className="lead">{book.summary}</p>
				<Toggle
					className={buttonVariants({ variant: "outline" })}
					aria-label={"K zopakování: " + book.title}
					pressed={marked}
					onPressedChange={toggle}
				>
					<Bookmark fill={marked ? "currentColor" : "none"} />K zopakování
				</Toggle>
				<Sheet
					open={sheetOpen}
					onOpenChange={(open) => {
						if (open) target.current = null;
						setSheetOpen(open);
					}}
					onOpenChangeComplete={(open) => {
						if (!open && target.current) {
							const heading = document.getElementById(target.current);
							heading?.focus({ preventScroll: true });
							heading?.scrollIntoView();
						}
					}}
				>
					<SheetTrigger className="mobile-contents">
						<List size={17} />
						Obsah rozboru
					</SheetTrigger>
					<SheetContent
						finalFocus={() => (target.current ? document.getElementById(target.current) : true)}
					>
						<SheetTitle>Obsah rozboru</SheetTitle>
						<SheetDescription>{book.title}</SheetDescription>
						{contents}
					</SheetContent>
				</Sheet>
				<Collapsible className="reader-contents">
					<CollapsibleTrigger>
						<List size={17} /> Obsah rozboru
					</CollapsibleTrigger>
					<CollapsibleContent>{contents}</CollapsibleContent>
				</Collapsible>
				{book.sections.map((s) => (
					<Fragment key={s.id}>
						<h2 id={s.id} tabIndex={-1}>
							{s.title}
						</h2>
						<Body text={s.text} sectionId={s.id} />
					</Fragment>
				))}
			</article>
		</>
	);
}
