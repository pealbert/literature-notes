import { ArrowUpRight, Bookmark, ChevronDown, Layers } from "lucide-react";
import { Fragment, use } from "react";

import { BookNote } from "@/components/BookNote";
import { BookVideos } from "@/components/BookVideos";
import { Body, inline, ReadingLayout } from "@/components/ReadingLayout";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { answers } from "@/constants/answers";
import { buttonVariants } from "@/constants/button";
import { overviews } from "@/constants/reader";
import { bookUrl, loadSections } from "@/lib/books";
import type { BookSource, ReaderProps } from "@/types";

const references = import.meta.glob<BookSource[]>(
	["@/data/json/*.json", "!@/data/json/index.json"],
	{ eager: true, query: "?references", import: "default" },
);
export function Reader({ book, section, detail, marked, toggle }: ReaderProps) {
	const sections = use(loadSections(book));
	const sources = Object.entries(references).find(([path]) =>
		path.endsWith("/" + book.id + ".json"),
	)?.[1];
	const overview = overviews[book.id];
	return (
		<ReadingLayout
			title={book.title}
			basePath={bookUrl(book)}
			sections={sections}
			section={section}
			detail={detail}
			intro={
				<>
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
				</>
			}
		>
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
										<CollapsibleContent keepMounted>{inline(answers[book.id])}</CollapsibleContent>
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
		</ReadingLayout>
	);
}
