import { expect, it } from "vite-plus/test";

import { shuffle } from "@/lib/shuffle";

it("zamíchá kopii sady a zachová i opakované položky", () => {
	const original = Object.freeze(["Hamlet", "Kytice", "Hamlet"]);
	const shuffled = shuffle(original);

	expect(shuffled).not.toBe(original);
	expect(shuffled.toSorted()).toEqual(["Hamlet", "Hamlet", "Kytice"]);
});
