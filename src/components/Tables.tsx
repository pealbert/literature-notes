import {
	BookOpen,
	ChevronDown,
	ChevronsDownUp,
	ChevronsUpDown,
	List,
	Search,
	Table2,
} from "lucide-react";
import { useId, useState } from "react";

import { MarkedExample } from "@/components/MarkedExample";
import { SearchStatus } from "@/components/SearchStatus";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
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
import { storageKeys } from "@/constants/storage";
import { genreLinks, tableSearch, tableViews } from "@/constants/tables";
import { biographies } from "@/lib/biographies";
import { books, bookUrl } from "@/lib/books";
import { searchDevices } from "@/lib/devices";
import { searchGenres } from "@/lib/genres";
import { readPref, savePref } from "@/lib/storage";
import { matchingAuthors, matchingBooks, tableCountLabel } from "@/lib/tables";
import type {
	Genre,
	LiteraryDevice,
	TableCardProps,
	TableCells,
	TableEntry,
	TableFilters,
	TableGridProps,
	TableLayout,
	TableView,
	TablesProps,
} from "@/types";

function tableRowKey(view: TableView, row: TableEntry) {
	return view.id + "/" + (row.href ?? row.name);
}

export function Tables({ search, mobile }: TablesProps) {
	const searchId = useId();
	const captionId = useId();
	const listId = useId();
	const params = new URLSearchParams(search);
	const [view, setView] = useState<TableView>(
		() => tableViews.find((item) => item.id === params.get("view")) ?? tableViews[0],
	);
	const [preferredLayout, setPreferredLayout] = useState<TableLayout | null>(() => {
		const saved = readPref(storageKeys.tableLayout);
		return saved === "list" || saved === "table" ? saved : null;
	});
	const layout = preferredLayout ?? (mobile ? "list" : "table");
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
	const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
	const rows = tableRows(view, queries[searchKey], filters);

	const allOpen = rows.every((row) => expanded.has(tableRowKey(view, row)));
	const ExpandIcon = allOpen ? ChevronsDownUp : ChevronsUpDown;
	const countLabel = tableCountLabel(view, rows.length);

	function setRowsOpen(items: TableEntry[], open: boolean) {
		setExpanded((current) => {
			const next = new Set(current);

			for (const item of items) {
				if (open) next.add(tableRowKey(view, item));
				else next.delete(tableRowKey(view, item));
			}

			return next;
		});
	}

	const content = (
		<>
			<search>
				<InputGroup>
					<InputGroupAddon>
						<Search size={18} />
					</InputGroupAddon>
					<label className="sr-only" htmlFor={searchId}>
						Filtrovat {layout === "list" ? "seznam" : "tabulku"} {view.genitive}
					</label>
					<span id={searchId + "-hint"} hidden>
						{tableSearch[searchKey].hint} Diakritiku můžeš vynechat.
					</span>
					<InputGroupInput
						id={searchId}
						aria-describedby={searchId + "-hint"}
						placeholder={tableSearch[searchKey].placeholder}
						value={queries[searchKey]}
						onChange={(e) => setQueries({ ...queries, [searchKey]: e.target.value })}
					/>
				</InputGroup>
			</search>
			{view.id === "genres" && (
				<ToggleGroup
					aria-label="Zařazení žánru"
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
			<div className="table-options">
				<ToggleGroup<TableLayout>
					className="layout-switch"
					aria-label="Způsob zobrazení"
					value={[layout]}
					onValueChange={([next]) => {
						if (!next) return;
						setPreferredLayout(next);
						savePref(storageKeys.tableLayout, next);
					}}
				>
					<ToggleGroupItem value="list">
						<List size={16} aria-hidden="true" /> Seznam
					</ToggleGroupItem>
					<ToggleGroupItem value="table">
						<Table2 size={16} aria-hidden="true" /> Tabulka
					</ToggleGroupItem>
				</ToggleGroup>
				<div className="table-actions">
					<span aria-hidden="true">
						{rows.length} {countLabel}
					</span>
					{layout === "list" && rows.length > 0 && (
						<Button
							variant="ghost"
							size="sm"
							className="h-10 text-primary"
							aria-controls={listId}
							onClick={() => setRowsOpen(rows, !allOpen)}
						>
							<ExpandIcon aria-hidden="true" />
							{allOpen ? "Sbalit vše" : "Rozbalit vše"}
						</Button>
					)}
				</div>
				<SearchStatus label={`Počet nalezených ${view.genitive}`} count={rows.length} />
			</div>
			{!rows.length ? (
				<Empty>Žádný výsledek.</Empty>
			) : layout === "list" ? (
				<ul id={listId} className="table-list" data-view={view.id} aria-label={view.caption}>
					{rows.map((entry) => (
						<TableCard
							key={tableRowKey(view, entry)}
							entry={entry}
							open={expanded.has(tableRowKey(view, entry))}
							onOpenChange={(open) => setRowsOpen([entry], open)}
						/>
					))}
				</ul>
			) : (
				<TableGrid view={view} rows={rows} captionId={captionId} />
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

function TableGrid({ view, rows, captionId }: TableGridProps) {
	const columns = Object.entries(view.columns);
	return (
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
					<TableHead scope="col" aria-sort="ascending">
						{view.rowHeading}
					</TableHead>
					{columns.map(([field, heading]) => (
						<TableHead key={field} scope="col">
							{heading}
						</TableHead>
					))}
				</TableRow>
			</TableHeader>
			<TableBody>
				{rows.map((entry) => (
					<TableRow key={tableRowKey(view, entry)}>
						<TableHead scope="row">{entryTitle(entry)}</TableHead>
						{columns.map(([field]) => (
							<TableCell key={field}>{entry.cells[field]}</TableCell>
						))}
					</TableRow>
				))}
			</TableBody>
		</Table>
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

function entryTitle({ name, href, pronunciation }: TableEntry) {
	const title = rowLabel(name);

	if (pronunciation)
		return (
			<>
				{title} <span className="font-normal text-muted-foreground">[{pronunciation}]</span>
			</>
		);

	return href ? <a href={href}>{title}</a> : title;
}

function TableCard({ entry, open, onOpenChange }: TableCardProps) {
	const { name, initials, byline, category, summary, detailLabel, detail } = entry;

	return (
		<li data-expanded={open}>
			<Collapsible open={open} onOpenChange={onOpenChange}>
				<header>
					{initials && (
						<span className="list-initials" aria-hidden="true">
							{initials}
						</span>
					)}
					<div>
						<h2>{entryTitle(entry)}</h2>
						{byline && <p>{byline}</p>}
						{category && <span className="list-category">{category}</span>}
					</div>
				</header>
				<div className="list-summary">{summary}</div>
				<CollapsibleTrigger aria-label={detailLabel + " – " + name}>
					{detailLabel}
					<ChevronDown size={18} aria-hidden="true" />
				</CollapsibleTrigger>
				<CollapsibleContent>
					<div className="list-detail">{detail}</div>
				</CollapsibleContent>
			</Collapsible>
		</li>
	);
}

function tableRows(view: TableView, query: string, filters: TableFilters): TableEntry[] {
	if (view.id === "devices") {
		return searchDevices(query, filters.device)
			.sort(compareByName)
			.map((device) => {
				const group = deviceGroups[device.group];
				const example = <MarkedExample text={device.example} />;

				return {
					name: device.name,
					category: group,
					summary: (
						<>
							<p>{device.description}</p>
							<blockquote>
								<span>{view.columns.example}</span>
								{example}
							</blockquote>
						</>
					),
					detailLabel: view.columns.effect,
					detail: device.effect,
					cells: {
						group,
						description: device.description,
						example,
						effect: device.effect,
					} satisfies TableCells<typeof view>,
				};
			});
	}

	if (view.id === "genres") {
		return searchGenres(query, filters.genre)
			.sort(compareByName)
			.map((genre) => {
				const related = genreLinks[genre.name];
				const features = (
					<>
						{genre.features}
						{related && (
							<a className="mt-1 block" href={related[1]}>
								{related[0]}
							</a>
						)}
					</>
				);
				const examples = genre.examples.map((title) => {
					const book = books.find((b) => b.title === title);

					return book ? (
						<a className="block" key={title} href={bookUrl(book)}>
							{title}
						</a>
					) : (
						<div key={title}>{title}</div>
					);
				});

				return {
					name: genre.name,
					category: genre.literaryType,
					summary: <p>{features}</p>,
					detailLabel: view.columns.examples,
					detail: examples,
					cells: {
						literaryType: genre.literaryType,
						features,
						examples,
					} satisfies TableCells<typeof view>,
				};
			});
	}

	if (view.id === "authors") {
		return matchingAuthors(query).map(({ name, pronunciation, works: authorBooks }) => {
			const parts = name.split(" ");
			const biography = <span className="whitespace-pre-line">{biographies.get(name)}</span>;
			const works = authorBooks.map((b) => (
				<a className="block" key={b.id} href={bookUrl(b)}>
					{b.title}
				</a>
			));

			return {
				name,
				initials: parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : ""),
				pronunciation,
				summary: (
					<div className="list-works" aria-label={view.columns.works} role="group">
						<BookOpen size={17} aria-hidden="true" />
						{works}
					</div>
				),
				detailLabel: view.columns.biography,
				detail: biography,
				cells: { biography, works } satisfies TableCells<typeof view>,
			};
		});
	}

	return matchingBooks(query).map((book) => {
		const { literaryType, form, genre } = book.classification;
		const displayForm = form.charAt(0).toLocaleUpperCase("cs") + form.slice(1);
		const publication = book.edition.firstPublicationOrPerformance;

		return {
			name: book.title,
			href: bookUrl(book),
			byline: book.author,
			category: literaryType,
			summary: (
				<dl>
					<dt>{view.columns.form}</dt>
					<dd>{displayForm}</dd>
					<dt>{view.columns.genre}</dt>
					<dd>{genre}</dd>
				</dl>
			),
			detailLabel: view.columns.publication,
			detail: publication,
			cells: {
				author: book.author,
				publication,
				literaryType,
				form: displayForm,
				genre,
			} satisfies TableCells<typeof view>,
		};
	});
}
