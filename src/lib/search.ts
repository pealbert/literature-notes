import { devices, deviceGroups } from "@/constants/devices";
import { genres } from "@/constants/genres";
import { chapters, theoryUrl } from "@/constants/theory";
import { books, authors, bookUrl, fold } from "@/lib/books";
import { theoryKeywords } from "@/lib/theory";
import type { SearchGroup, TableView } from "@/types";

function tableUrl(view: TableView["id"], q: string) {
	return "/tables?" + new URLSearchParams({ view, q });
}

export const searchGroups: SearchGroup[] = [
	{
		id: "books",
		label: "Díla",
		items: books.map((book) => ({ name: book.title, detail: book.author, href: bookUrl(book) })),
	},
	{
		id: "authors",
		label: "Autoři",
		items: authors.map((name) => ({ name, detail: "", href: tableUrl("authors", name) })),
	},
	{
		id: "genres",
		label: "Žánry",
		items: genres.map(({ name, literaryType }) => ({
			name,
			detail: literaryType,
			href: tableUrl("genres", name),
		})),
	},
	{
		id: "devices",
		label: "Tropy a figury",
		items: devices.map(({ name, group }) => ({
			name,
			detail: deviceGroups[group],
			href: tableUrl("devices", name),
		})),
	},
	{
		id: "theory",
		label: "Teorie",
		items: chapters.flatMap((chapter) => [
			{ name: chapter.title, detail: "", href: theoryUrl(chapter), aliases: [] },
			...Object.entries(chapter.sections).map(([id, name]) => ({
				name,
				detail: chapter.title,
				href: theoryUrl(chapter, id),
				aliases: theoryKeywords[id] ?? [],
			})),
		]),
	},
];

function scoreText(name: string, needle: string, keywords: string[]) {
	if (name === needle) return 1;
	if (name.startsWith(needle)) return 0.9;
	if (name.includes(needle)) return 0.7;
	return keywords.some((word) => word.includes(needle)) ? 0.4 : 0;
}

export function searchScore(value: string, query: string, keywords: string[] = []) {
	return scoreText(fold(value), fold(query.trim()), keywords.map(fold));
}

// The catalogue is static. Normalize it once when global search loads.
function indexItem(item: SearchGroup["items"][number]) {
	const aliases = (item.aliases ?? []).map((label) => ({ label, text: fold(label) }));
	return {
		item,
		name: fold(item.name),
		keywords: aliases.length ? [] : [fold(item.detail)],
		aliases,
	};
}

const index = searchGroups.map((group) => ({ ...group, items: group.items.map(indexItem) }));

function rankItem({ item, name, keywords, aliases }: ReturnType<typeof indexItem>, needle: string) {
	let score = scoreText(name, needle, keywords);
	let label = item.name;
	for (const alias of aliases) {
		const hit = scoreText(alias.text, needle, []);
		if (hit > score) {
			score = hit;
			label = alias.label + " · " + item.name;
		}
	}
	return { ...item, name: label, score };
}

export function searchResults(query: string) {
	const needle = fold(query.trim());
	return index
		.map((group) => ({
			...group,
			items: group.items
				.map((entry) => rankItem(entry, needle))
				.filter((item) => item.score > 0)
				.sort((a, b) => b.score - a.score),
		}))
		.filter((group) => group.items.length > 0)
		.sort((a, b) => b.items[0].score - a.items[0].score);
}
