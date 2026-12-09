import { Search } from "lucide-react";
import { useState } from "react";

import { books, authors, bookUrl, fold } from "../lib/books";
export function Tables() {
	const [authorMode, setMode] = useState(false),
		[query, setQuery] = useState("");
	const matches = books.filter((b) =>
		fold(b.title + " " + b.author + " " + b.classification.genre).includes(fold(query.trim())),
	);
	return (
		<>
			<header className="page-heading">
				<h1>Rychlé tabulky</h1>
				<p>Porovnej vydání, literární žánry a životopisy autorů.</p>
			</header>
			<div className="tabs">
				{["Díla", "Autoři"].map((t, i) => (
					<button key={t} aria-pressed={authorMode === !!i} onClick={() => setMode(!!i)}>
						{t}
					</button>
				))}
			</div>
			<div className="searchbox">
				<Search size={18} />
				<input
					aria-label="Filtrovat tabulku"
					placeholder="Hledat dílo, autora nebo žánr…"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
				/>
			</div>
			{!matches.length ? (
				<p className="empty">Žádný výsledek.</p>
			) : (
				<div
					className="table-scroll data-table"
					tabIndex={0}
					role="region"
					aria-label="Srovnávací tabulka"
				>
					<table>
						<thead>
							<tr>
								{(authorMode
									? ["Autor", "Život a tvorba", "Díla v knihovně"]
									: ["Dílo", "Autor", "První vydání nebo uvedení", "Literární druh", "Žánr"]
								).map((h) => (
									<th key={h}>{h}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{authorMode
								? authors
										.filter((n) => matches.some((b) => b.author === n))
										.map((n) => {
											const works = books.filter((b) => b.author === n);
											return (
												<tr key={n}>
													<th>{n}</th>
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
											<th>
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
