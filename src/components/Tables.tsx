import { AlignLeft, BookOpen, Repeat2, Search, Sparkles } from "lucide-react";
import { useId, useState } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { SearchStatus } from "@/components/SearchStatus";
import { deviceFilters, deviceGroups } from "@/constants/devices";
import { genreFilters } from "@/constants/genres";
import { tableSearch, tableViews } from "@/constants/tables";
import { authors, books, bookUrl, fold } from "@/lib/books";
import { searchDevices } from "@/lib/devices";
import { searchGenres } from "@/lib/genres";
import type { TableFilters, TableView } from "@/types";

export function Tables() {
	const searchId = useId();
	const captionId = useId();
	const [view, setView] = useState<TableView>(tableViews[0]);
	const [queries, setQueries] = useState({ books: "", genres: "", devices: "" });
	const [filters, setFilters] = useState<TableFilters>({
		genre: "Vše",
		device: "all",
		onlyWithExamples: false,
	});
	const searchKey = view.id === "authors" ? "books" : view.id;
	const query = queries[searchKey];
	const rows = tableRows(view.id, query, filters);

	return (
		<>
			<header className="page-heading">
				<h1>Rychlé tabulky</h1>
				<p>Zopakuj si literární teorii a objev další užitečné souvislosti.</p>
			</header>
			<div className="tabs" role="group" aria-label="Zobrazená tabulka">
				{tableViews.map((t) => (
					<button key={t.id} aria-pressed={view.id === t.id} onClick={() => setView(t)}>
						{t.label}
					</button>
				))}
			</div>
			{view.id === "genres" && (
				<dl className="table-guide">
					<div>
						<dt>
							<BookOpen size={17} aria-hidden="true" />
							Literární druhy
						</dt>
						<dd>
							<strong>Epika</strong> vypráví příběh, <strong>lyrika</strong> vyjadřuje pocity a{" "}
							<strong>drama</strong> předvádí děj řečí a jednáním postav. Lyricko-epická díla
							spojují příběh s prožitky a náladami.
						</dd>
					</div>
					<div>
						<dt>
							<AlignLeft size={17} aria-hidden="true" />
							Literární formy
						</dt>
						<dd>
							<strong>Próza</strong> se člení na věty a odstavce, <strong>poezie</strong> obvykle na
							verše a sloky. <em>Hamlet</em> je tragédie převážně ve verších, <em>Bílá nemoc</em> je
							tragédie v próze.
						</dd>
					</div>
				</dl>
			)}
			{view.id === "devices" && (
				<dl className="table-guide">
					<div>
						<dt>
							<Sparkles size={17} aria-hidden="true" />
							Tropy
						</dt>
						<dd>
							Vytvářejí obrazná pojmenování. V metafoře <em>moře lidí</em> vystihuje slovo{" "}
							<strong>moře</strong> velikost davu.
						</dd>
					</div>
					<div>
						<dt>
							<Repeat2 size={17} aria-hidden="true" />
							Figury
						</dt>
						<dd>
							Pracují se zvukem a stavbou výpovědi. Anafora opakuje stejný začátek vět, třeba{" "}
							<em>
								„<strong>Čekám</strong> ráno. <strong>Čekám</strong> večer.“
							</em>
						</dd>
					</div>
				</dl>
			)}
			<search className="searchbox">
				<Search size={18} />
				<label className="sr-only" htmlFor={searchId}>
					Filtrovat tabulku {view.genitive}
				</label>
				<span id={searchId + "-hint"} hidden>
					{tableSearch[searchKey].hint} Diakritiku můžeš vynechat.
				</span>
				<input
					id={searchId}
					aria-describedby={searchId + "-hint"}
					placeholder={tableSearch[searchKey].placeholder}
					value={query}
					onChange={(e) => setQueries({ ...queries, [searchKey]: e.target.value })}
				/>
			</search>
			{view.id === "genres" && (
				<div className="genre-filters">
					<div className="filterbar" role="group" aria-label="Literární druh">
						{genreFilters.map((label) => (
							<button
								key={label}
								aria-pressed={filters.genre === label}
								onClick={() => setFilters({ ...filters, genre: label })}
							>
								{label}
							</button>
						))}
					</div>
					<label className="check">
						<input
							type="checkbox"
							checked={filters.onlyWithExamples}
							onChange={(e) => setFilters({ ...filters, onlyWithExamples: e.target.checked })}
						/>
						Pouze žánry s příklady děl
					</label>
				</div>
			)}
			{view.id === "devices" && (
				<div className="filterbar" role="group" aria-label="Druh jazykového prostředku">
					{deviceFilters.map(({ id, label }) => (
						<button
							key={id}
							aria-pressed={filters.device === id}
							onClick={() => setFilters({ ...filters, device: id })}
						>
							{label}
						</button>
					))}
				</div>
			)}
			<SearchStatus label={`Počet nalezených ${view.genitive}`} count={rows.length} />
			{!rows.length ? (
				<p className="empty">Žádný výsledek.</p>
			) : (
				<div
					className="table-scroll data-table"
					tabIndex={0}
					role="region"
					aria-labelledby={captionId}
				>
					<table className={view.id === "devices" || view.id === "books" ? "min-w-220" : undefined}>
						<caption id={captionId} className="sr-only">
							{view.caption}
						</caption>
						<thead className={view.id === "genres" ? "genre-head" : undefined}>
							<tr>
								{view.headings.map((h) => (
									<th key={h} scope="col">
										{h}
									</th>
								))}
							</tr>
						</thead>
						<tbody>{rows}</tbody>
					</table>
				</div>
			)}
		</>
	);
}

function rowLabel(name: string) {
	const start = name.indexOf("(");

	if (start === -1) return name;

	return (
		<>
			{name.slice(0, start)}
			<span className="font-normal">{name.slice(start)}</span>
		</>
	);
}

function tableRows(view: TableView["id"], query: string, filters: TableFilters) {
	if (view === "devices") {
		return searchDevices(query, filters.device).map((device) => (
			<tr key={device.name}>
				<th scope="row">{rowLabel(device.name)}</th>
				<td>{deviceGroups[device.group]}</td>
				<td>{device.description}</td>
				<td>
					<MarkedExample text={device.example} />
				</td>
				<td>{device.effect}</td>
			</tr>
		));
	}

	if (view === "genres") {
		return searchGenres(query, filters.genre, filters.onlyWithExamples).map((genre) => (
			<tr key={genre.name}>
				<th scope="row">{rowLabel(genre.name)}</th>
				<td>{genre.literaryType}</td>
				<td>{genre.features}</td>
				<td>
					{genre.examples.length === 0 && "—"}
					{genre.examples.map((title) => {
						const book = books.find((b) => b.title === title);

						return book ? (
							<a className="block" key={title} href={bookUrl(book)}>
								{title}
							</a>
						) : (
							<div key={title}>{title}</div>
						);
					})}
				</td>
			</tr>
		));
	}

	const term = fold(query.trim());
	const matches = books.filter((b) =>
		fold(b.title + " " + b.author + " " + b.classification.genre).includes(term),
	);

	if (view === "authors") {
		const matchingAuthors = authors.filter((name) => matches.some((b) => b.author === name));

		return matchingAuthors.map((name) => {
			const works = books.filter((b) => b.author === name);

			return (
				<tr key={name}>
					<th scope="row">{rowLabel(name)}</th>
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
		});
	}

	return matches.map((b) => (
		<tr key={b.id}>
			<th scope="row">
				<a href={bookUrl(b)}>{rowLabel(b.title)}</a>
			</th>
			<td>{b.author}</td>
			<td>{b.edition.firstPublicationOrPerformance}</td>
			<td>{b.classification.literaryType}</td>
			<td>{b.classification.form}</td>
			<td>{b.classification.genre}</td>
		</tr>
	));
}
