import { describe, expect, it } from "vite-plus/test";

import { readingIndex } from "@/lib/reading-section";

describe("Obsah rozboru", () => {
	it("od přehledu sleduje poslední nadpis v horní části okna", () => {
		expect(readingIndex([420, 900, 1500], 800, 2000)).toBe(0);
		expect(readingIndex([-360, 161, 700], 800, 1200)).toBe(0);
		expect(readingIndex([-361, 160, 699], 800, 1199)).toBe(1);
		expect(readingIndex([-361, 160, 699], 480, 1519)).toBe(0);
	});

	it("na konci stránky vybere i krátkou poslední kapitolu", () => {
		expect(readingIndex([-800, -50, 390], 800, 0.5)).toBe(2);
		expect(readingIndex([-798, -48, 392], 800, 2.5)).toBe(1);
	});
});
