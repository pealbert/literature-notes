import {
	ArrowRight,
	BookOpen,
	ChevronDown,
	History,
	MessagesSquare,
	Search,
	WholeWord,
	X,
} from "lucide-react";
import { Fragment, use, useRef, useState } from "react";

import QuickDefinitions from "@/components/QuickDefinitions";
import { Body, ReadingLayout } from "@/components/ReadingLayout";
import { SearchStatus } from "@/components/SearchStatus";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyTitle } from "@/components/ui/empty";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { chapters, theoryUrl } from "@/constants/theory";
import { fold } from "@/lib/books";
import { loadTheory, theoryKeywords } from "@/lib/theory";
import type { TheoryProps } from "@/types";

const icons = [
	{ Icon: WholeWord, color: "teal" },
	{ Icon: MessagesSquare, color: "purple" },
	{ Icon: BookOpen, color: "blue" },
	{ Icon: History, color: "amber" },
];

function TheoryOverview({ mobile }: Pick<TheoryProps, "mobile">) {
	const input = useRef<HTMLInputElement>(null);
	const [query, setQuery] = useState("");
	const needle = fold(query.trim()).replace(/\s+/g, " ");
	const matches = chapters.flatMap((item, index) => {
		const wholeChapter = fold(item.title).includes(needle);
		const sections = Object.entries(item.sections).flatMap(([id, title]) => {
			if (wholeChapter || fold(title).includes(needle)) return [{ id, title, alias: "" }];
			const alias = theoryKeywords[id]?.find((term) => fold(term).includes(needle));
			return alias ? [{ id, title, alias }] : [];
		});
		return sections.length ? [{ item, sections, ...icons[index] }] : [];
	});
	function clear() {
		setQuery("");
		input.current?.focus();
	}

	return (
		<div className="theory-grid">
			<header className="page-heading">
				<div>
					<h1>Teorie</h1>
					<p>Český jazyk a literatura k ústní maturitě</p>
				</div>
				<search>
					<InputGroup>
						<InputGroupAddon>
							<Search size={18} aria-hidden="true" />
						</InputGroupAddon>
						<InputGroupInput
							ref={input}
							aria-label="Hledat v teorii"
							placeholder="Hledat téma nebo pojem…"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Escape") clear();
							}}
						/>
						{query && (
							<InputGroupButton onClick={clear} aria-label="Vymazat hledání">
								<X size={16} />
							</InputGroupButton>
						)}
					</InputGroup>
				</search>
			</header>
			{mobile && <QuickDefinitions mobile />}
			<div className="theory-chapters">
				<SearchStatus
					label="Počet témat"
					count={matches.reduce((n, m) => n + m.sections.length, 0)}
				/>
				{matches.map(({ item, sections, Icon, color }) => {
					const links = (
						<ul>
							{sections.map(({ id, title, alias }) => (
								<li key={id}>
									<a href={theoryUrl(item, id)}>
										<span>
											{alias && <strong>{alias} · </strong>}
											{title}
										</span>
										<ArrowRight aria-hidden="true" size={15} />
									</a>
								</li>
							))}
						</ul>
					);
					return (
						<article key={item.id}>
							<Collapsible>
								<div className="theory-chapter">
									<div>
										<h2>
											<a href={theoryUrl(item)}>
												<span className={"action-icon " + color}>
													<Icon aria-hidden="true" size={21} />
												</span>
												{item.title}
												<ArrowRight aria-hidden="true" size={17} />
											</a>
										</h2>
										{!needle && <p>{item.description}</p>}
									</div>
									{!needle && (
										<CollapsibleTrigger>
											{sections.length} témat
											<span className="sr-only"> v kapitole {item.title}</span>
											<ChevronDown size={16} aria-hidden="true" />
										</CollapsibleTrigger>
									)}
								</div>
								{needle ? links : <CollapsibleContent>{links}</CollapsibleContent>}
							</Collapsible>
						</article>
					);
				})}
				{!matches.length && (
					<Empty>
						<EmptyTitle>
							<h2>Žádné téma nenalezeno</h2>
						</EmptyTitle>
						<p>Zkus jiný pojem nebo kratší část slova.</p>
						<button className="font-semibold text-primary hover:underline" onClick={clear}>
							Zobrazit všechny kapitoly
						</button>
					</Empty>
				)}
			</div>
			{!mobile && <QuickDefinitions />}
		</div>
	);
}

export default function Theory({ chapter, section, mobile }: TheoryProps) {
	if (!chapter) return <TheoryOverview mobile={mobile} />;
	const sections = use(loadTheory(chapter));
	return (
		<ReadingLayout
			theory
			basePath={theoryUrl(chapter)}
			title={chapter.title}
			sections={sections}
			section={section}
			intro={
				<>
					<header className="reader-title">
						<h1>{chapter.title}</h1>
					</header>
					<p className="lead">{chapter.description}</p>
				</>
			}
		>
			{sections.map((s) => (
				<Fragment key={s.id}>
					<h2 id={s.id} tabIndex={-1}>
						{s.title}
					</h2>
					<Body text={s.text} sectionId={s.id} />
				</Fragment>
			))}
		</ReadingLayout>
	);
}
