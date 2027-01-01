import { afterEach, expect, it, vi } from "vite-plus/test";

import { storageKeys } from "@/constants/storage";
import { readIdList, readPref, savePref } from "@/lib/storage";

afterEach(() => {
	vi.unstubAllGlobals();
});

it("zachová dříve uložené volby a zapíše změny pod původní klíče", () => {
	const values = new Map([
		["cetba.marks", '["hamlet"]'],
		["cetba.starredCards", '["genres/bajka"]'],
		["cetba.tableLayout", "list"],
		["cetba.theme", "dark"],
	]);
	vi.stubGlobal("localStorage", {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => {
			values.set(key, value);
		},
	});

	expect(readPref(storageKeys.marks)).toBe('["hamlet"]');
	expect(readPref(storageKeys.starredCards)).toBe('["genres/bajka"]');
	expect(readPref(storageKeys.tableLayout)).toBe("list");
	expect(readPref(storageKeys.theme)).toBe("dark");
	expect(savePref(storageKeys.theme, "light")).toBe(true);
	expect(values.get("cetba.theme")).toBe("light");
});

it.each(["{", "null", "42", '{"id":"hamlet"}'])("ignoruje poškozený seznam %s", (raw) => {
	vi.stubGlobal("localStorage", { getItem: () => raw });
	expect(readIdList(storageKeys.marks)).toEqual([]);
});

it("zachová pořadí textových identifikátorů ve smíšeném seznamu", () => {
	vi.stubGlobal("localStorage", { getItem: () => '["genres/bajka",null,3,{},"books/hamlet"]' });
	expect(readIdList(storageKeys.starredCards)).toEqual(["genres/bajka", "books/hamlet"]);
});
