import { genreGroups, genres } from "@/constants/genres";
import { fold } from "@/lib/books";
import type { GenreFilter } from "@/types";

export function searchGenres(query: string, filter: GenreFilter = "Vše", onlyWithExamples = false) {
	const term = fold(query.trim());

	return genres.filter(({ name, literaryType, features, examples }) => {
		if (onlyWithExamples && examples.length === 0) return false;
		if (filter !== "Vše" && genreGroups[literaryType] !== filter) return false;

		return [name, literaryType, features, ...examples].some((value) => fold(value).includes(term));
	});
}
