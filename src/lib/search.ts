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

export function searchScore(value: string, query: string, keywords: string[] = []) {
	const needle = fold(query.trim());
	const name = fold(value);
	if (name === needle) return 1;
	if (name.startsWith(needle)) return 0.9;
	if (name.includes(needle)) return 0.7;
	return keywords.some((word) => fold(word).includes(needle)) ? 0.4 : 0;
}

export function searchResults(query: string) {
	return searchGroups
		.map((group) => ({
			...group,
			items: group.items
				.map((item) => {
					const aliases = item.aliases ?? [];
					let score = searchScore(item.name, query, aliases.length ? [] : [item.detail]);
					let name = item.name;
					if (query.trim())
						for (const alias of aliases) {
							const hit = searchScore(alias, query);
							if (hit > score) {
								score = hit;
								name = alias + " · " + item.name;
							}
						}
					return { ...item, name, score };
				})
				.filter((item) => item.score > 0)
				.sort((a, b) => b.score - a.score),
		}))
		.filter((group) => group.items.length > 0)
		.sort((a, b) => b.items[0].score - a.items[0].score);
}
