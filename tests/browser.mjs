import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { launch } from "./chrome.mjs";

let browser;
before(async () => {
	browser = await launch();
});
after(async () => {
	await browser?.close();
});

void test("Uložené knihy se synchronizují mezi kartami prohlížeče", async (t) => {
	const first = await browser.page(t, "/");
	const second = await browser.page(t, "/");
	await first.click('[aria-label="K zopakování: Hamlet"]');
	await first.wait("document.querySelector('.bookmark[aria-pressed=true]') !== null");
	await second.click('[aria-label="K zopakování: Bílá nemoc"]');
	const saved = await browser.page(t, "/saved");
	await saved.wait("!!document.querySelector('.book-card')");
	assert.deepEqual(
		await saved.evaluate(
			"Array.from(document.querySelectorAll('.book-card h3'), h=>h.textContent)",
		),
		["Bílá nemoc", "Hamlet"],
	);
	await first.wait("document.querySelectorAll('.bookmark[aria-pressed=true]').length === 2");
	await second.click('[aria-label="K zopakování: Hamlet"]');
	await saved.wait("document.querySelectorAll('.book-card').length === 1");
});

void test("Hvězdičky se projeví v otevřeném přehledu i po opětovném načtení", async (t) => {
	const saved = await browser.page(t, "/saved");
	await saved.wait("!!document.querySelector('section .catalog-heading .count')");
	const cards = await browser.page(t, "/practice/flashcards");
	await cards.click('[aria-label="Označit k zopakování"]');
	await cards.wait("!!document.querySelector('.card-tools [aria-pressed=true]')");
	await saved.wait("document.querySelectorAll('.saved-cards .flashcard').length === 1");
	const reopened = await browser.page(t, "/saved");
	await reopened.click(".saved-cards .card-tools button");
	await cards.wait("!!document.querySelector('.card-tools [aria-pressed=false]')");
});

void test("Dnešní opakování spojí uložená díla s kartičkami a po pauze naváže na další otázku", async (t) => {
	const library = await browser.page(t, "/");
	await library.evaluate(`
		localStorage.setItem("cetba.marks", JSON.stringify(["hamlet"]));
		localStorage.setItem("cetba.starredCards", JSON.stringify(["books/hamlet","definitions/epika"]));
	`);
	const page = await browser.page(t, "/saved");
	await page.wait("document.querySelector('.daily-meta')?.textContent.includes('0 z 2')");
	assert.equal(await page.evaluate("!!document.querySelector('.daily-question')"), false);
	await page.click(".daily-review > button");
	await page.wait("document.activeElement.matches('.daily-question h3')");
	const question = await page.evaluate("document.activeElement.textContent");
	await page.click(".daily-actions button");
	await page.wait("document.activeElement.matches('.daily-answer')");
	await page.click(".daily-actions button:first-child");
	await page.wait("document.activeElement.textContent === 'Epika'");
	await page.click(".daily-actions button");
	await page.click(".daily-actions button:nth-child(2)");
	await page.wait("document.querySelector('.daily-meta').textContent.includes('1 z 2')");
	await page.click(".daily-actions button:last-child");
	await page.wait("document.activeElement.textContent.includes('Pokračovat')");

	const resumed = await browser.page(t, "/saved");
	await resumed.click(".daily-review > button");
	await resumed.wait("!!document.querySelector('.daily-question h3')");
	assert.equal(
		await resumed.evaluate("document.querySelector('.daily-question h3').textContent"),
		question,
	);
	await resumed.click(".daily-actions button");
	await resumed.click(".daily-actions button:nth-child(2)");
	await resumed.wait(
		"document.querySelector('.daily-review h2').textContent === 'Pro dnešek hotovo'",
	);
	const complete = await browser.page(t, "/saved");
	await complete.wait("document.querySelector('.daily-meta')?.textContent.includes('2 z 2')");
	await complete.click(".daily-review > button");
	await complete.wait("document.querySelector('.daily-meta').textContent.includes('0 z 2')");
	assert.equal(
		await complete.evaluate("document.querySelectorAll('.saved-cards .flashcard').length"),
		2,
	);
});

void test("Chyba při stažení tabulek zachová navigaci a nabídne nové načtení", async (t) => {
	const page = await browser.page(t, "/");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1100,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.send("Network.enable");
	await page.send("Network.setCacheDisabled", { cacheDisabled: true });
	await page.send("Network.setBlockedURLs", { urls: ["*Tables-*.js"] });
	await page.click('.site-nav a[href="/tables"]');
	await page.wait("document.querySelector('[role=alert]')?.innerText.includes('Zkusit znovu')");
	assert.ok(await page.evaluate("!!document.querySelector('.site-nav')"));
	await page.send("Network.setBlockedURLs", { urls: [] });
	await page.click("[role=alert] button");
	await page.wait("!!document.querySelector('table')");
});

void test("Rozpracovaný test lze při přechodu na kartičky zachovat nebo opustit", async (t) => {
	const page = await browser.page(t, "/practice/quiz");
	const cards = '.tabs a[href="/practice/flashcards"]';
	await page.click(".options button");
	await page.wait("!!document.querySelector('.options button:disabled')");
	const question = await page.evaluate("document.querySelector('.study-panel h2').textContent");
	await page.click(cards);
	await page.wait("!!document.querySelector('[role=alertdialog]')");
	await page.click("[role=alertdialog] button:first-child");
	await page.wait("!document.querySelector('[role=alertdialog]')");
	assert.equal(
		await page.evaluate("document.querySelector('.study-panel h2').textContent"),
		question,
	);
	await page.wait("!!document.querySelector('.options button:disabled')");
	await page.click(cards);
	await page.click("[data-slot=alert-dialog-action]");
	await page.wait("!!document.querySelector('.flashcard')");
});

void test("Tlačítko Zpět respektuje potvrzení u rozpracovaného testu", async (t) => {
	const page = await browser.page(t, "/");
	await page.click('a[href="/practice/quiz"]');
	await page.click(".options button");
	await page.wait("!!document.querySelector('.options button:disabled')");
	await page.evaluate("history.back()");
	await page.wait(
		"location.pathname === '/practice/quiz' && !!document.querySelector('[role=alertdialog]')",
	);
	await page.click("[role=alertdialog] button:first-child");
	await page.wait(
		"!document.querySelector('[role=alertdialog]') && !!document.querySelector('.options button:disabled')",
	);
	await page.evaluate("history.back()");
	await page.click("[data-slot=alert-dialog-action]");
	await page.wait("location.pathname === '/' && !!document.querySelector('.book-grid')");
});

void test("Knihovna najde větu i přes tučné písmo a bez diakritiky", async (t) => {
	const page = await browser.page(t, "/");
	await page.evaluate("document.querySelector('search input').focus()");
	await page.send("Input.insertText", { text: "ofelie je soucasne" });
	await page.wait("!!document.querySelector('.hit-links a[href=\"/books/hamlet/characters\"]')");
	assert.equal(await page.evaluate("document.querySelectorAll('.book-card').length"), 1);
});

void test("Dlouhé rozbory používají pouze nativní posuvník", async (t) => {
	const page = await browser.page(t, "/books/hamlet");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1100,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.wait(
		"!!document.getElementById('characters') && document.documentElement.scrollHeight > innerHeight",
	);
	await page.evaluate("document.fonts.ready.then(() => true)");
	assert.equal(
		await page.evaluate("getComputedStyle(document.documentElement).scrollbarWidth"),
		"auto",
	);
	await page.evaluate("scrollTo(0,document.documentElement.scrollHeight)");
	await page.wait("scrollY > 0");
	assert.equal(await page.evaluate("document.querySelectorAll('.scroll-progress').length"), 0);
});

async function enter(page) {
	for (const type of ["keyDown", "keyUp"])
		await page.send("Input.dispatchKeyEvent", {
			type,
			key: "Enter",
			code: "Enter",
			text: type === "keyDown" ? "\r" : "",
			windowsVirtualKeyCode: 13,
		});
}

void test("Reset testu lze zrušit a všech pět otázek dokončit klávesnicí", async (t) => {
	const page = await browser.page(t, "/practice/quiz");
	for (let i = 1; i <= 5; i++) {
		await page.wait("!!document.querySelector('.options button:enabled')");
		await page.evaluate("document.querySelector('.options button').focus()");
		await enter(page);
		await page.wait(
			"document.activeElement?.textContent.includes('Další otázka') || document.activeElement?.textContent.includes('Zobrazit výsledek')",
		);
		if (i === 1) {
			await page.click(".restart-quiz");
			await page.wait("!!document.querySelector('[role=alertdialog]')");
			await page.click("[role=alertdialog] button:first-child");
			await page.wait("!document.querySelector('[role=alertdialog]')");
			await page.evaluate("document.querySelector('.study-panel > div:last-child button').focus()");
		}
		await enter(page);
		await page.wait("document.activeElement?.matches('.study-panel h2')");
	}
	assert.equal(await page.evaluate("document.activeElement.textContent"), "Výsledek testu");
});

void test("Mobilní menu se otevře od pravého okraje a zavře tahem zpět", async (t) => {
	const page = await browser.page(t, "/");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 320,
		height: 780,
		mobile: true,
		deviceScaleFactor: 1,
	});
	await page.send("Emulation.setTouchEmulationEnabled", { enabled: true });
	await page.wait("!!document.querySelector('.open-menu')");
	async function swipe(start, end) {
		const touch = (type, x) =>
			page.send("Input.dispatchTouchEvent", { type, touchPoints: x ? [{ x, y: 280 }] : [] });
		await touch("touchStart", start);
		for (let i = 1; i <= 8; i++) await touch("touchMove", start + ((end - start) * i) / 8);
		await touch("touchEnd");
	}
	await swipe(317, 60);
	await page.wait(
		"document.querySelector('[data-navigation]')?.getBoundingClientRect().right <= innerWidth+1",
	);
	await swipe(75, 310);
	await page.wait("!document.querySelector('[data-navigation]')");
});

void test("Tabulky rozbalí jen filtrované položky a zachovají výběr při změně zobrazení", async (t) => {
	const page = await browser.page(t, "/tables");
	await page.click(".layout-switch button:first-child");
	const openCount = "document.querySelectorAll('li [aria-expanded=true]').length";
	for (const [index, count] of [18, 20, 48, 34].entries()) {
		await page.click("[role=tab]:nth-child(" + (index + 1) + ")");
		await page.wait("document.querySelectorAll('.table-list > li').length === " + count);
		await page.click(".table-actions button");
		await page.wait(openCount + " === " + count);
		await page.click(".table-actions button");
		await page.wait(openCount + " === 0");
	}
	await page.evaluate(
		"Array.from(document.querySelectorAll('.filterbar button')).find(b => b.textContent==='Drama').click()",
	);
	await page.wait("document.querySelectorAll('.table-list > li').length === 3");
	await page.click(".table-actions button");
	await page.wait(openCount + " === 3");
	await page.click(".layout-switch button:last-child");
	await page.wait("document.querySelectorAll('tbody tr').length === 3");
	await page.click(".layout-switch button:first-child");
	await page.click(".filterbar button:first-child");
	await page.wait("document.querySelectorAll('.table-list > li').length === 34");
	assert.equal(await page.evaluate(openCount), 3);
});

void test("Platné stránky vracejí 200 a neznámé režimy, knihy a kapitoly 404", async () => {
	const valid = [
		"/",
		"/practice",
		"/practice/quiz",
		"/practice/flashcards",
		"/saved",
		"/tables",
		"/books/hamlet",
		"/books/hamlet/characters",
	];
	const invalid = ["/unknown", "/practice/oral-exam", "/books/missing", "/books/hamlet/unknown"];
	for (const path of [...valid, ...invalid]) {
		const response = await fetch(new URL(path, browser.base), { headers: { accept: "text/html" } });
		assert.equal(response.status, valid.includes(path) ? 200 : 404, path);
		await response.text();
	}
});

void test("Odebrání knihy v jiné kartě nesmaže odpovědi v probíhajícím testu", async (t) => {
	const library = await browser.page(t, "/");
	await library.click('[aria-label="K zopakování: Hamlet"]');
	await library.wait("!!document.querySelector('.bookmark[aria-pressed=true]')");
	const quiz = await browser.page(t, "/practice/quiz");
	await quiz.click(".practice-controls .filterbar button:nth-child(2)");
	await quiz.click("[role=checkbox]");
	await quiz.wait("document.querySelector('.study-panel .eyebrow')?.innerText.endsWith('1')");
	await quiz.click(".options button");
	await quiz.wait("!!document.querySelector('.options button:disabled')");
	await library.click('[aria-label="K zopakování: Hamlet"]');
	await quiz.wait("document.querySelector('.check')?.textContent.includes('(0)')");
	assert.ok(await quiz.evaluate("!!document.querySelector('.options button:disabled')"));
	await quiz.click(".study-panel > div:last-child button");
	await quiz.wait("document.querySelector('.study-panel h2')?.textContent === 'Výsledek testu'");
	await quiz.click(".study-panel button");
	await quiz.wait("!!document.querySelector('.empty')");
});

void test("Počítadlo v navigaci vynechá neznámou kartičku stejně jako uložený seznam", async (t) => {
	const page = await browser.page(t, "/");
	await page.evaluate(
		"localStorage.setItem('cetba.starredCards', JSON.stringify(['books/hamlet','genres/neznamy']))",
	);
	const saved = await browser.page(t, "/saved");
	await saved.send("Emulation.setDeviceMetricsOverride", {
		width: 1100,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await saved.wait("document.querySelectorAll('.saved-cards .flashcard').length === 1");
	await saved.wait("document.querySelector('.site-nav b')?.textContent.endsWith('1')");
});

void test("Po odebrání díla přejde fokus na sousední záložku nebo odkaz do knihovny", async (t) => {
	const library = await browser.page(t, "/");
	await library.evaluate(
		"localStorage.setItem('cetba.marks', JSON.stringify(['bila-nemoc','hamlet','kytice']))",
	);
	const page = await browser.page(t, "/saved");
	await page.wait("document.querySelectorAll('.bookmark').length === 3");
	await page.evaluate("document.querySelectorAll('.bookmark')[1].focus()");
	for (const [left, label] of [
		[2, "Kytice"],
		[1, "Bílá nemoc"],
	]) {
		await enter(page);
		await page.wait("document.querySelectorAll('.bookmark').length === " + left);
		assert.equal(
			await page.evaluate("document.activeElement.getAttribute('aria-label')"),
			"K zopakování: " + label,
		);
	}
	await enter(page);
	await page.wait("!!document.querySelector('.empty a')");
	assert.ok(await page.evaluate("document.activeElement.matches('.empty a[href=\"/\"]')"));
});

void test("Opakovaný výběr stejné kapitoly vrátí fokus i stránku na její nadpis", async (t) => {
	const page = await browser.page(t, "/books/hamlet/characters");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1200,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.wait("document.activeElement.id === 'characters' && scrollY > 0");
	const historyLength = await page.evaluate("history.length");
	await page.evaluate("scrollTo(0,0)");
	await page.click(".reader-contents button");
	await page.wait("!!document.querySelector('.reader-contents a[aria-current]')");
	await page.evaluate("document.querySelector('.reader-contents a[aria-current]').focus()");
	await enter(page);
	await page.wait("document.activeElement.id === 'characters' && scrollY > 0");
	assert.equal(await page.evaluate("history.length"), historyLength);
});

void test("Sněžení je volitelné, pamatuje si volbu a respektuje motiv i omezení pohybu", async (t) => {
	const home = await browser.page(t, "/");
	await home.evaluate("localStorage.setItem('cetba.theme','dark')");
	const page = await browser.page(t, "/saved");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1100,
		height: 780,
		mobile: false,
		deviceScaleFactor: 1,
	});
	const motion = (value) =>
		page.send("Emulation.setEmulatedMedia", {
			features: [{ name: "prefers-reduced-motion", value }],
		});
	await motion("no-preference");
	const control = '.header-actions [aria-label="Sněžení"]';
	await page.wait("!!document.querySelector('.header-actions [aria-pressed=false]')");
	assert.equal(await page.evaluate("!!document.querySelector('.snowfall')"), false);
	await page.evaluate("document.querySelector(" + JSON.stringify(control) + ").focus()");
	await enter(page);
	await page.wait("!!document.querySelector('canvas.snowfall[aria-hidden=true]')");
	const snowColor = "document.querySelector('.snowfall')?.getContext('2d').fillStyle";
	await page.wait(snowColor + " !== '#000000'");
	const originalColor = await page.evaluate(snowColor);
	assert.equal(
		await page.evaluate("getComputedStyle(document.querySelector('.snowfall')).pointerEvents"),
		"none",
	);
	await motion("reduce");
	await page.wait("!document.querySelector('.snowfall')");
	await motion("no-preference");
	await page.wait("!!document.querySelector('.snowfall')");
	await page.click(".theme");
	await page.wait("!document.querySelector('.snowfall, .snow-toggle')");
	await page.click(".theme");
	await page.wait("!!document.querySelector('.snowfall')");
	await page.wait(snowColor + " !== '#000000'");
	assert.equal(await page.evaluate(snowColor), originalColor);

	const mobile = await browser.page(t, "/");
	await mobile.send("Emulation.setDeviceMetricsOverride", {
		width: 320,
		height: 780,
		mobile: true,
		deviceScaleFactor: 1,
	});
	await mobile.wait(
		"!!document.querySelector('.open-menu') && !!document.querySelector('.snowfall')",
	);
	await mobile.click(".open-menu");
	await mobile.wait(
		"!!document.querySelector('[data-navigation] [role=switch][aria-checked=true]')",
	);
	assert.equal(
		await mobile.evaluate(
			"document.querySelector('[data-navigation] [role=switch]').textContent.trim()",
		),
		"Sněžení",
	);
	await mobile.click("[data-navigation] [role=switch]");
	await mobile.wait("!document.querySelector('.snowfall')");
	assert.equal(await mobile.evaluate("localStorage.getItem('cetba.snowfall')"), "false");
});

void test("Uložené téma se nastaví před načtením aplikace", async (t) => {
	const page = await browser.page(t, "/");
	await page.send("Network.enable");
	await page.send("Network.setCacheDisabled", { cacheDisabled: true });
	await page.send("Network.setBlockedURLs", { urls: ["*assets/index-*.js"] });
	for (const [theme, system] of [
		["dark", "light"],
		["light", "dark"],
		[null, "dark"],
	]) {
		await page.send("Emulation.setEmulatedMedia", {
			features: [{ name: "prefers-color-scheme", value: system }],
		});
		await page.evaluate(
			theme
				? "localStorage.setItem('cetba.theme','" + theme + "')"
				: "localStorage.removeItem('cetba.theme')",
		);
		const url = new URL("/?theme=" + theme, browser.base).href;
		await page.send("Page.navigate", { url });
		await page.wait("location.href === '" + url + "' && document.readyState === 'complete'");
		assert.equal(await page.evaluate("document.getElementById('app').childElementCount"), 0);
		assert.equal(
			await page.evaluate("getComputedStyle(document.documentElement).colorScheme"),
			theme ?? system,
		);
	}
});
