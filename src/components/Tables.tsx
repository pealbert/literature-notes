import { Search } from "lucide-react";
import { useId, useState } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { SearchStatus } from "@/components/SearchStatus";
import { Empty } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
	Table,
	TableHeader,
	TableBody,
	TableCaption,
	TableCell,
	TableRow,
	TableHead,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { deviceFilters, deviceGroups } from "@/constants/devices";
import { genreFilters } from "@/constants/genres";
import { tableSearch, tableViews } from "@/constants/tables";
import { biographies } from "@/lib/biographies";
import { authors, books, booksByTitle, bookUrl, fold } from "@/lib/books";
import { searchDevices } from "@/lib/devices";
import { searchGenres } from "@/lib/genres";
import type { Genre, LiteraryDevice, TableFilters, TableView, TablesProps } from "@/types";

export function Tables({ search }: TablesProps) {
	const searchId = useId();
	const captionId = useId();
	const params = new URLSearchParams(search);
	const [view, setView] = useState<TableView>(
		() => tableViews.find((item) => item.id === params.get("view")) ?? tableViews[0],
	);
	const searchKey = view.id === "authors" ? "books" : view.id;
	const [queries, setQueries] = useState(() => ({
		books: "",
		genres: "",
		devices: "",
		[searchKey]: params.get("q") ?? "",
	}));
	const [filters, setFilters] = useState<TableFilters>({
		genre: "Vše",
		device: "all",
	});
	const query = queries[searchKey];
	const rows = tableRows(view.id, query, filters);

	const content = (
		<>
			<search>
				<InputGroup>
					<InputGroupAddon>
						<Search size={18} />
					</InputGroupAddon>
					<label className="sr-only" htmlFor={searchId}>
						Filtrovat tabulku {view.genitive}
					</label>
					<span id={searchId + "-hint"} hidden>
						{tableSearch[searchKey].hint} Diakritiku můžeš vynechat.
					</span>
					<InputGroupInput
						id={searchId}
						aria-describedby={searchId + "-hint"}
						placeholder={tableSearch[searchKey].placeholder}
						value={query}
						onChange={(e) => setQueries({ ...queries, [searchKey]: e.target.value })}
					/>
				</InputGroup>
			</search>
			{view.id === "genres" && (
				<ToggleGroup
					aria-label="Literární druh"
					value={[filters.genre]}
					onValueChange={([genre]) => {
						if (genre) setFilters({ ...filters, genre });
					}}
				>
					{genreFilters.map((label) => (
						<ToggleGroupItem key={label} value={label}>
							{label}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
			)}
			{view.id === "devices" && (
				<ToggleGroup
					aria-label="Druh jazykového prostředku"
					value={[filters.device]}
					onValueChange={([device]) => {
						if (device) setFilters({ ...filters, device });
					}}
				>
					{deviceFilters.map(({ id, label }) => (
						<ToggleGroupItem key={id} value={id}>
							{label}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
			)}
			<SearchStatus label={`Počet nalezených ${view.genitive}`} count={rows.length} />
			{!rows.length ? (
				<Empty>Žádný výsledek.</Empty>
			) : (
				<Table
					containerClassName="data-table"
					aria-labelledby={captionId}
					className={view.id === "devices" || view.id === "books" ? "min-w-220" : undefined}
				>
					<TableCaption id={captionId} className="sr-only">
						{view.caption}
					</TableCaption>
					<TableHeader className={view.id === "genres" ? "genre-head" : undefined}>
						<TableRow>
							{view.headings.map((h, index) => (
								<TableHead key={h} scope="col" aria-sort={index === 0 ? "ascending" : undefined}>
									{h}
								</TableHead>
							))}
						</TableRow>
					</TableHeader>
					<TableBody>{rows}</TableBody>
				</Table>
			)}
		</>
	);

	return (
		<>
			<header className="page-heading">
				<h1>Rychlé tabulky</h1>
				<p>Zopakuj si literární teorii a objev další užitečné souvislosti.</p>
			</header>
			<Tabs
				value={view.id}
				onValueChange={(id) => {
					const next = tableViews.find((item) => item.id === id);
					if (next) setView(next);
				}}
			>
				<TabsList aria-label="Zobrazená tabulka" activateOnFocus>
					{tableViews.map((t) => (
						<TabsTrigger key={t.id} value={t.id}>
							{t.label}
						</TabsTrigger>
					))}
				</TabsList>
				{tableViews.map(({ id }) => (
					<TabsContent key={id} value={id} keepMounted>
						{id === view.id ? content : null}
					</TabsContent>
				))}
			</Tabs>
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

function compareByName(a: Genre | LiteraryDevice, b: Genre | LiteraryDevice) {
	return a.name.localeCompare(b.name, "cs");
}

function authorSurname(name: string) {
	// Borovský je přízvisko podle rodiště.
	if (name === "Karel Havlíček Borovský") return "Havlíček";

	return name.slice(name.lastIndexOf(" ") + 1);
}

function tableRows(view: TableView["id"], query: string, filters: TableFilters) {
	if (view === "devices") {
		return searchDevices(query, filters.device)
			.sort(compareByName)
			.map((device) => (
				<TableRow key={device.name}>
					<TableHead scope="row">{rowLabel(device.name)}</TableHead>
					<TableCell>{deviceGroups[device.group]}</TableCell>
					<TableCell>{device.description}</TableCell>
					<TableCell>
						<MarkedExample text={device.example} />
					</TableCell>
					<TableCell>{device.effect}</TableCell>
				</TableRow>
			));
	}

	if (view === "genres") {
		return searchGenres(query, filters.genre)
			.sort(compareByName)
			.map((genre) => (
				<TableRow key={genre.name}>
					<TableHead scope="row">{rowLabel(genre.name)}</TableHead>
					<TableCell>{genre.literaryType}</TableCell>
					<TableCell>{genre.features}</TableCell>
					<TableCell>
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
					</TableCell>
				</TableRow>
			));
	}

	const term = fold(query.trim());
	const matches = booksByTitle.filter((b) =>
		fold(b.title + " " + b.author + " " + b.classification.genre).includes(term),
	);

	if (view === "authors") {
		const matchingAuthors = authors
			.filter((name) => matches.some((b) => b.author === name))
			.sort(
				(a, b) =>
					authorSurname(a).localeCompare(authorSurname(b), "cs") || a.localeCompare(b, "cs"),
			);

		return matchingAuthors.map((name) => {
			const works = books.filter((b) => b.author === name);

			return (
				<TableRow key={name}>
					<TableHead scope="row">{rowLabel(name)}</TableHead>
					<TableCell>{biographies.get(name)}</TableCell>
					<TableCell>
						{works.map((b) => (
							<a className="block" key={b.id} href={bookUrl(b)}>
								{b.title}
							</a>
						))}
					</TableCell>
				</TableRow>
			);
		});
	}

	return matches.map((b) => (
		<TableRow key={b.id}>
			<TableHead scope="row">
				<a href={bookUrl(b)}>{rowLabel(b.title)}</a>
			</TableHead>
			<TableCell>{b.author}</TableCell>
			<TableCell>{b.edition.firstPublicationOrPerformance}</TableCell>
			<TableCell>{b.classification.literaryType}</TableCell>
			<TableCell>
				{b.classification.form.charAt(0).toLocaleUpperCase("cs") + b.classification.form.slice(1)}
			</TableCell>
			<TableCell>{b.classification.genre}</TableCell>
		</TableRow>
	));
}
