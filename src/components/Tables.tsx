import { Search } from "lucide-react";
import { useId, useState } from "react";

import { SearchStatus } from "@/components/SearchStatus";
import { tableHeadings, tableViews } from "@/constants/tables";
import { books, authors, bookUrl, fold } from "@/lib/books";

export function Tables() {
	const searchId = useId();
	const captionId = useId();
	const [authorMode, setMode] = useState(false),
		[query, setQuery] = useState("");

	const matches = books.filter((b) =>
		fold(b.title + " " + b.author + " " + b.classification.genre).includes(fold(query.trim())),
	);
	const matchingAuthors = authors.filter((n) => matches.some((b) => b.author === n));

	return (
		<>
			<header className="page-heading">
				<h1>Rychlé tabulky</h1>
				<p>Porovnej vydání, literární žánry a životopisy autorů.</p>
			</header>
			<div className="tabs" role="group" aria-label="Zobrazená tabulka">
				{tableViews.map((t, i) => (
					<button key={t} aria-pressed={authorMode === !!i} onClick={() => setMode(!!i)}>
						{t}
					</button>
				))}
			</div>
			<search className="searchbox">
				<Search size={18} />
				<label className="sr-only" htmlFor={searchId}>
					{authorMode ? "Filtrovat tabulku autorů" : "Filtrovat tabulku děl"}
				</label>
				<span id={searchId + "-hint"} hidden>
					Zadej název díla, autora nebo žánr. Diakritiku můžeš vynechat.
				</span>
				<input
					id={searchId}
					aria-describedby={searchId + "-hint"}
					placeholder="Hledat dílo, autora nebo žánr…"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
				/>
			</search>
			<SearchStatus
				label={authorMode ? "Počet nalezených autorů" : "Počet nalezených děl"}
				count={authorMode ? matchingAuthors.length : matches.length}
			/>
			{!matches.length ? (
				<p className="empty">Žádný výsledek.</p>
			) : (
				<div
					className="table-scroll data-table"
					tabIndex={0}
					role="region"
					aria-labelledby={captionId}
				>
					<table>
						<caption id={captionId} className="sr-only">
							{authorMode
								? "Autoři, jejich život a tvorba"
								: "Díla, jejich vydání a literární zařazení"}
						</caption>
						<thead>
							<tr>
								{(authorMode ? tableHeadings.authors : tableHeadings.books).map((h) => (
									<th key={h} scope="col">
										{h}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{authorMode
								? matchingAuthors.map((n) => {
										const works = books.filter((b) => b.author === n);

										return (
											<tr key={n}>
												<th scope="row">{n}</th>
												<td>{works[0].authorBiography}</td>
												<td>
													{works.map((b) => (
														<a className="block" key={b.id} href={bookUrl(b)}>
															{b.title}
														</a>
													))}
												</td>
											</tr>
										);
									})
								: matches.map((b) => (
										<tr key={b.id}>
											<th scope="row">
												<a href={bookUrl(b)}>{b.title}</a>
											</th>
											<td>{b.author}</td>
											<td>{b.edition.firstPublicationOrPerformance}</td>
											<td>{b.classification.literaryType}</td>
											<td>{b.classification.genre}</td>
										</tr>
									))}
						</tbody>
					</table>
				</div>
			)}
		</>
	);
}
