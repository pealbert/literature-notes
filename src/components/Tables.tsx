import { AlignLeft, BookOpen, Repeat2, Search, Sparkles } from "lucide-react";
import { useId, useState } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { SearchStatus } from "@/components/SearchStatus";
import { Checkbox } from "@/components/ui/checkbox";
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
import { authors, books, bookUrl, fold } from "@/lib/books";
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
		onlyWithExamples: false,
	});
	const query = queries[searchKey];
	const rows = tableRows(view.id, query, filters);

	const content = (
		<>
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
				<div className="genre-filters">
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
					<label className="check">
						<Checkbox
							checked={filters.onlyWithExamples}
							onCheckedChange={(onlyWithExamples) => setFilters({ ...filters, onlyWithExamples })}
						/>
						Pouze žánry s příklady děl
					</label>
				</div>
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
							{view.headings.map((h) => (
								<TableHead key={h} scope="col">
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

function tableRows(view: TableView["id"], query: string, filters: TableFilters) {
	const term = fold(query.trim());
	const exactFirst = (a: Genre | LiteraryDevice, b: Genre | LiteraryDevice) =>
		Number(fold(b.name) === term) - Number(fold(a.name) === term);

	if (view === "devices") {
		return searchDevices(query, filters.device)
			.sort(exactFirst)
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
		return searchGenres(query, filters.genre, filters.onlyWithExamples)
			.sort(exactFirst)
			.map((genre) => (
				<TableRow key={genre.name}>
					<TableHead scope="row">{rowLabel(genre.name)}</TableHead>
					<TableCell>{genre.literaryType}</TableCell>
					<TableCell>{genre.features}</TableCell>
					<TableCell>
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
					</TableCell>
				</TableRow>
			));
	}

	const matches = books.filter((b) =>
		fold(b.title + " " + b.author + " " + b.classification.genre).includes(term),
	);

	if (view === "authors") {
		const matchingAuthors = authors.filter((name) => matches.some((b) => b.author === name));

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
			<TableCell>{b.classification.form}</TableCell>
			<TableCell>{b.classification.genre}</TableCell>
		</TableRow>
	));
}
