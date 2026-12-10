import { ArrowLeft, Bookmark, List } from "lucide-react";
import { Fragment, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { bookUrl, type Book } from "@/lib/books";

function inline(text: string) {
	return text
		.split(/(\[[^\]]+\]\((?:<[^>]+>|[^)]+)\)|\*\*[^*]+\*\*|\*[^*]+\*|_[^_\n]+_)/g)
		.map((token, i) => {
			const link = token.match(/^\[([^\]]+)\]\(<?(.+?)>?\)$/);
			if (link)
				return /^https?:\/\//.test(link[2]) ? (
					<a key={i} href={link[2]} target="_blank" rel="noreferrer">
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
function Body({ text }: { text: string }) {
	return text.split(/\n\s*\n/).map((block, i) => {
		const lines = block.split("\n");
		if (block.startsWith("|")) {
			const cells = (row: string) =>
				row
					.slice(1, -1)
					.split("|")
					.map((x) => x.trim());
			return (
				<div key={i} className="table-scroll">
					<table>
						<thead>
							<tr>
								{cells(lines[0]).map((c) => (
									<th key={c}>{inline(c)}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{lines.slice(2).map((row) => (
								<tr key={row}>
									{cells(row).map((c, j) => (
										<td key={j}>{inline(c)}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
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
export function Reader({
	book,
	section,
	marked,
	toggle,
}: {
	book: Book;
	section?: string;
	marked: boolean;
	toggle: () => void;
}) {
	useEffect(() => {
		if (section) document.getElementById(section)?.scrollIntoView();
		else window.scrollTo(0, 0);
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
				<Button variant="outline" aria-pressed={marked} onClick={toggle}>
					<Bookmark fill={marked ? "currentColor" : "none"} />K zopakování
				</Button>
				<details className="reader-contents">
					<summary>
						<List size={17} /> Obsah rozboru
					</summary>
					{book.sections.map((s) => (
						<a key={s.id} href={bookUrl(book, s.id)}>
							{s.title}
						</a>
					))}
				</details>
				{book.sections.map((s) => (
					<Fragment key={s.id}>
						<h2 id={s.id}>{s.title}</h2>
						<Body text={s.text} />
					</Fragment>
				))}
			</article>
		</>
	);
}
