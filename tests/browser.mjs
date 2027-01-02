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
	const timer = "document.querySelector('.daily-review [role=timer]')?.innerText";
	assert.match(await page.evaluate(timer), /Nová sada za (\d+ h )?\d+ min/);
	assert.equal(
		await page.evaluate(
			"getComputedStyle(document.querySelector('.daily-review [role=timer]')).fontSize",
		),
		await page.evaluate("getComputedStyle(document.querySelector('.daily-meta')).fontSize"),
	);
	assert.equal(await page.evaluate("!!document.querySelector('.daily-question')"), false);
	await page.click(".daily-review > button");
	await page.wait("document.activeElement.matches('.daily-question h3')");
	assert.ok(await page.evaluate(timer));
	const question = await page.evaluate("document.activeElement.textContent");
	await page.click(".daily-actions button");
	await page.wait("document.activeElement.matches('.daily-answer')");
	await page.click(".daily-actions button:first-child");
	await page.wait("document.activeElement.matches('.daily-question h3')");
	assert.notEqual(await page.evaluate("document.activeElement.textContent"), question);
	await page.click(".daily-actions button");
	await page.wait("document.activeElement.matches('.daily-answer')");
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
	assert.ok(await complete.evaluate(timer));
	await complete.click(".daily-review > button");
	await complete.wait("document.querySelector('.daily-meta').textContent.includes('0 z 2')");
	// Saved cards load independently of the daily review.
	await complete.wait("!!document.querySelector('.saved-cards')");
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

async function positions(page, selector) {
	await page.evaluate("document.fonts.ready.then(() => true)");
	return page.evaluate(`Array.from(document.querySelectorAll(${JSON.stringify(selector)}), el => {
		const { x, y } = el.getBoundingClientRect();
		return [x, y];
	})`);
}

void test("Přepnutí testu a kartiček neposune témata ani ikony", async (t) => {
	const page = await browser.page(t, "/practice/quiz");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1200,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.wait("!!document.querySelector('.quiz-length')");
	const controls = ".tabs svg, .practice-controls button, .study-panel, .flashcards";
	const quiz = await positions(page, controls);
	await page.click('.tabs a[href="/practice/flashcards"]');
	await page.wait("!!document.querySelector('.flashcards')");
	assert.deepEqual(await positions(page, controls), quiz);
});

void test("Změna zobrazení tabulek neposune přepínač ani začátek výsledků", async (t) => {
	const page = await browser.page(t, "/tables");
	const controls = ".layout-switch, .layout-switch svg, .table-list, .data-table";
	for (const width of [320, 1440]) {
		await page.send("Emulation.setDeviceMetricsOverride", {
			width,
			height: 800,
			mobile: width === 320,
			deviceScaleFactor: 1,
		});
		await page.click(".layout-switch button:first-child");
		await page.wait("!!document.querySelector('.table-list')");
		const list = await positions(page, controls);
		await page.click(".layout-switch button:last-child");
		await page.wait("!!document.querySelector('.data-table')");
		assert.deepEqual(await positions(page, controls), list);
	}
	const icons = await positions(page, ".layout-switch svg");
	await page.evaluate("document.querySelector('search input').focus()");
	await page.send("Input.insertText", { text: "xyzxyz" });
	await page.wait("!!document.querySelector('.empty')");
	assert.deepEqual(await positions(page, ".layout-switch svg"), icons);
});

void test("Tabulky rozbalí jen filtrované položky a zachovají výběr při změně zobrazení", async (t) => {
	const page = await browser.page(t, "/tables");
	await page.click(".layout-switch button:first-child");
	assert.ok(
		await page.evaluate(`(() => {
			const group = document.querySelector('.layout-switch');
			const [list, table] = Array.from(group.querySelectorAll('button'), b => b.getBoundingClientRect());
			return list.left === group.getBoundingClientRect().left + group.clientLeft &&
				list.right === table.left && table.right === group.getBoundingClientRect().right - group.clientLeft &&
				list.height === group.clientHeight && table.height === group.clientHeight;
		})()`),
	);
	const openCount = "document.querySelectorAll('li [aria-expanded=true]').length";
	for (const [index, count] of [18, 20, 48, 51].entries()) {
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
	await page.wait("document.querySelectorAll('.table-list > li').length === 51");
	assert.equal(await page.evaluate(openCount), 3);
});

void test("Seznam rozbalí životopis přes celou šířku a zachová fokus na tlačítku", async (t) => {
	const page = await browser.page(t, "/tables?view=authors");
	for (const width of [1200, 320]) {
		await page.send("Emulation.setDeviceMetricsOverride", {
			width,
			height: 800,
			mobile: width === 320,
			deviceScaleFactor: 1,
		});
		if (width === 1200) {
			await page.wait("!!document.querySelector('.data-table')");
			await page.click(".layout-switch button:first-child");
		}
		await page.wait("!!document.querySelector('.table-list button')");
		await page.evaluate("document.querySelector('.table-list button').focus()");
		await enter(page);
		await page.wait("document.activeElement.matches('.table-list button[aria-expanded=true]')");
		await page.wait("!!document.querySelector('.table-list .list-detail')?.offsetHeight");
		assert.ok(
			await page.evaluate(`(() => {
			const list = document.querySelector('.table-list');
			const row = list.firstElementChild;
			const detail = row.querySelector('.list-detail');
			const content = row.querySelector('[data-slot=collapsible]');
			const style = getComputedStyle(content);
			const width = content.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
			return row.offsetWidth === list.clientWidth &&
				Math.abs(detail.clientWidth - width) < 1 &&
				document.documentElement.scrollWidth <= innerWidth;
		})()`),
		);
		await enter(page);
		await page.wait("document.activeElement.matches('.table-list button[aria-expanded=false]')");
	}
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
		"/books/hamlet/videos",
		"/theory",
		"/theory/lexicology",
		"/theory/literary-theory/rhyme",
		"/theory/literary-history/poetism",
	];
	const invalid = [
		"/unknown",
		"/theory/missing",
		"/theory/lexicology/rhyme",
		"/theory/literary-history/poetism/unknown",
		"/practice/oral-exam",
		"/books/missing",
		"/books/hamlet/unknown",
		"/books/hamlet/oral-exam",
		"/books/hamlet/sources",
	];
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

void test("Obsah rozboru sleduje čtení v obou směrech bez změny adresy a fokusu", async (t) => {
	const page = await browser.page(t, "/books/hamlet/characters");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1200,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	const current = (id) =>
		page.wait(
			`document.querySelector('.reader-contents a[aria-current="location"]')?.pathname === '/books/hamlet/${id}'`,
		);
	await page.wait("document.activeElement.id === 'characters'");
	await current("characters");
	const before = await page.evaluate("[location.href, history.length, document.activeElement.id]");
	await page.evaluate("document.getElementById('language-and-style').scrollIntoView()");
	await current("language-and-style");
	await page.evaluate("scrollTo(0,document.documentElement.scrollHeight)");
	await current("videos");
	await page.evaluate("document.getElementById('author').scrollIntoView()");
	await current("author");
	assert.deepEqual(
		await page.evaluate("[location.href, history.length, document.activeElement.id]"),
		before,
	);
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
	assert.ok(
		await page.evaluate(`(() => {
		const contents = document.querySelector('nav[aria-label="Obsah rozboru"]');
		const article = document.querySelector('article').getBoundingClientRect();
		const box = contents.getBoundingClientRect();
		return box.left >= article.right && box.top >= 0 && box.bottom <= innerHeight;
	})()`),
	);
	await page.evaluate("scrollTo(0,0)");
	await page.wait(
		`!!document.querySelector('.reader-contents a[href$="/publication"][aria-current]')`,
	);
	await page.evaluate(`document.querySelector('.reader-contents a[href$="/characters"]').focus()`);
	await enter(page);
	await page.wait("document.activeElement.id === 'characters' && scrollY > 0");
	assert.equal(await page.evaluate("history.length"), historyLength);
});

void test("Přehled Lakomce odliší premiéru a nabídne záložku i na mobilu", async (t) => {
	const page = await browser.page(t, "/books/lakomec");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 320,
		height: 720,
		mobile: true,
		deviceScaleFactor: 1,
	});
	await page.wait("!!document.querySelector('article h1')");
	const overview = await page.evaluate("document.querySelector('article dl')?.textContent");
	for (const value of [
		"Molière",
		"Premiéra",
		"1668",
		"Světová literatura",
		"Klasicismus",
		"Drama",
		"Komedie",
	]) {
		assert.ok(overview?.includes(value), value);
	}
	const bookmark = 'article [aria-label="K zopakování: Lakomec"]';
	assert.equal(await page.evaluate(`document.querySelector('${bookmark}').textContent`), "");
	await page.click(bookmark);
	await page.wait("!!document.querySelector('article [aria-pressed=true]')");
	await page.click(".mobile-contents");
	await page.click('[role="dialog"] a[href="/books/lakomec/characters"]');
	await page.wait("document.activeElement.id === 'characters'");
	assert.ok(await page.evaluate("document.documentElement.scrollWidth <= innerWidth"));
});

void test("Rozbor nabídne odkazy a načte pouze zvolené video", async (t) => {
	const page = await browser.page(t, "/books/lakomec/videos");
	await page.wait("document.activeElement.id === 'videos'");
	assert.equal(await page.evaluate("document.querySelectorAll('iframe').length"), 0);
	assert.deepEqual(
		await page.evaluate(
			"Array.from(document.querySelectorAll('article a[href*=\"youtube.com/watch\"]'), a => a.href)",
		),
		[
			"https://www.youtube.com/watch?v=Y3CEDUmXVn4",
			"https://www.youtube.com/watch?v=3cQ_oJjJtMU",
			"https://www.youtube.com/watch?v=-vdUw6YY028",
			"https://www.youtube.com/watch?v=UeadKEa7m1k",
		],
	);
	await page.send("Network.enable");
	await page.send("Network.setBlockedURLs", { urls: ["*youtube-nocookie.com*"] });
	await page.evaluate(
		`document.querySelector('button[aria-label="Přehrát rozbor díla Lakomec"]').focus()`,
	);
	await enter(page);
	await page.wait("document.querySelectorAll('iframe').length === 1");
	assert.equal(await page.evaluate("document.activeElement.tagName"), "IFRAME");
	assert.equal(
		await page.evaluate("document.querySelector('iframe').src"),
		"https://www.youtube-nocookie.com/embed/Y3CEDUmXVn4?autoplay=1",
	);
});

void test("U Havlíčka je diskuse o díle oddělená od videa o autorovi", async (t) => {
	const page = await browser.page(t, "/books/basne-a-epigramy/videos");
	await page.wait("document.activeElement.id === 'videos'");
	assert.deepEqual(
		await page.evaluate(
			"Array.from(document.querySelectorAll('.book-video h3'), h => h.textContent)",
		),
		["O díle a autorovi", "O autorovi"],
	);
	assert.deepEqual(
		await page.evaluate("Array.from(document.querySelectorAll('.book-video a'), a => a.href)"),
		["https://www.youtube.com/watch?v=RKv5UOs9fBk", "https://www.youtube.com/watch?v=yTlIzqtaaBI"],
	);
	assert.equal(
		await page.evaluate(
			"document.querySelectorAll('.book-video [data-slot=tooltip-trigger]').length",
		),
		0,
	);
});

void test("Klára a Slunce vysvětlí automatický překlad bez spuštění videa", async (t) => {
	const page = await browser.page(t, "/books/klara-a-slunce/videos");
	await page.wait("document.activeElement.id === 'videos'");
	assert.deepEqual(
		await page.evaluate("Array.from(document.querySelectorAll('.book-video a'), a => a.href)"),
		["https://www.youtube.com/watch?v=3brUEwJnVt0", "https://www.youtube.com/watch?v=IaCr-KHq86w"],
	);
	const help = ".book-video [data-slot=tooltip-trigger]";
	assert.deepEqual(
		await page.evaluate(`Array.from(document.querySelectorAll('${help}'), b => b.textContent)`),
		["EN · Automatické titulky CZ"],
	);
	await page.evaluate("document.querySelector('.video-preview').focus()");
	for (const type of ["keyDown", "keyUp"])
		await page.send("Input.dispatchKeyEvent", {
			type,
			key: "Tab",
			code: "Tab",
			windowsVirtualKeyCode: 9,
		});
	assert.ok(await page.evaluate(`document.activeElement.matches('${help}')`));
	await page.wait("!!document.querySelector('[role=tooltip]')?.innerText.includes('Čeština')");
	await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" });
	await page.wait("!document.querySelector('[role=tooltip]')");
	assert.equal(await page.evaluate("document.querySelectorAll('iframe').length"), 0);
});

void test("Sněžení je volitelné, pamatuje si volbu a respektuje motiv i omezení pohybu", async (t) => {
	const home = await browser.page(t, "/");
	await home.evaluate("localStorage.setItem('cetba.theme','dark')");
	const page = await browser.page(t, "/saved");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1102,
		height: 782,
		mobile: false,
		deviceScaleFactor: 1.25,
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
	// At 125% zoom, rounding to whole pixels must not leave a strip uncleared.
	await page.wait(`(() => {
		const canvas = document.querySelector('.snowfall');
		const { a, d } = canvas.getContext('2d').getTransform();
		return Math.abs(a * canvas.clientWidth - canvas.width) < 0.001 &&
			Math.abs(d * canvas.clientHeight - canvas.height) < 0.001;
	})()`);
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

void test("U maturity nabídne otázku, chyby a odkaz na kartičku vybrané knihy", async (t) => {
	const page = await browser.page(t, "/books/hamlet/exam-preparation");
	await page.wait("document.activeElement.id==='exam-preparation'");
	await page.evaluate("document.querySelector('#exam-preparation ~ details summary').focus()");
	await enter(page);
	await page.wait("!!document.querySelector('#exam-preparation ~ details[open]')");
	assert.ok(
		await page.evaluate(
			"document.querySelector('#exam-preparation ~ details[open]').innerText.includes('Yorickova lebka')",
		),
	);
	assert.equal(
		await page.evaluate("document.querySelectorAll('#exam-preparation ~ details').length"),
		1,
	);
	assert.equal(
		await page.evaluate(
			"document.querySelector('article').textContent.includes('Zdroje a literatura')",
		),
		false,
	);
	await page.evaluate("document.querySelector('.reader-practice button').focus()");
	await enter(page);
	await page.wait("document.activeElement.matches('.reader-practice button[aria-expanded=true]')");
	await page.wait(
		"!!document.querySelector('.reader-practice [data-slot=collapsible-content]')?.offsetHeight",
	);
	await enter(page);
	await page.wait("document.activeElement.matches('.reader-practice button[aria-expanded=false]')");
	await page.click('article a[href="/practice/flashcards?book=hamlet"]');
	await page.wait("!!document.querySelector('.flashcard')");
	assert.ok(
		await page.evaluate("document.querySelector('.flashcard').textContent.includes('Hamlet')"),
	);
});
void test("Rozšířené rozbory se vejdou na mobil i desktop v obou motivech", async (t) => {
	for (const id of ["hamlet", "kytice", "farma-zvirat"]) {
		const page = await browser.page(t, "/books/" + id + "/themes");
		await page.wait("document.activeElement.id==='themes'");
		for (const width of [320, 1200]) {
			await page.send("Emulation.setDeviceMetricsOverride", {
				width,
				height: 800,
				mobile: width === 320,
				deviceScaleFactor: 1,
			});
			for (const dark of [true, false]) {
				await page.evaluate(
					"document.documentElement.classList.toggle('dark'," +
						dark +
						");document.querySelectorAll('article details').forEach(el=>el.open=true)",
				);
				assert.ok(
					await page.evaluate(
						"document.documentElement.scrollWidth<=innerWidth && document.querySelectorAll('article h2').length===11",
					),
					id,
				);
			}
		}
	}
});

void test("Výsledek hledání otevře příslušnou podkapitolu a poznámka zůstane u svého díla", async (t) => {
	const page = await browser.page(t, "/");
	await page.wait("!!document.querySelector('search input')");
	await page.evaluate("document.querySelector('search input').focus()");
	await page.send("Input.insertText", { text: "yorickova lebka" });
	await page.click('.hit-links a[href="/books/hamlet/exam-preparation?detail=1"]');
	await page.wait(
		"document.activeElement?.parentElement?.id==='exam-preparation-1' && document.activeElement.parentElement.open",
	);
	await page.evaluate(
		"document.querySelector('#book-note').closest('details').open=true;document.querySelector('#book-note').focus()",
	);
	await page.send("Input.insertText", { text: "Zápis z četby" });
	await page.wait("localStorage.getItem('cetba.note.hamlet')==='Zápis z četby'");
	const other = await browser.page(t, "/books/kytice");
	await other.wait("document.querySelector('#book-note')?.value===''");
	const again = await browser.page(t, "/books/hamlet");
	await again.wait("document.querySelector('#book-note')?.value==='Zápis z četby'");
});
void test("Teorie propojí hledání, obsah kapitoly a mobilní přehledy", async (t) => {
	const page = await browser.page(t, "/theory");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1200,
		height: 800,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.wait("document.querySelectorAll('.theory-grid article').length===4");
	await page.click(".open-search");
	await page.wait("document.activeElement.matches('[role=combobox]')");
	await page.send("Input.insertText", { text: "ABBA" });
	await page.wait("document.querySelector('[role=option]')?.innerText.includes('ABBA')");
	await page.click("[role=option]");
	await page.wait("document.activeElement.id === 'rhyme'");
	assert.equal(await page.evaluate("location.pathname"), "/theory/literary-theory/rhyme");
	await page.click('.reader-contents a[href$="/prosody"]');
	await page.wait("document.activeElement.id === 'prosody'");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 320,
		height: 780,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.click(".mobile-contents");
	await page.click('[role=dialog] a[href$="/reported-speech"]');
	await page.wait("document.activeElement.id === 'reported-speech'");
	assert.ok(
		await page.evaluate(
			"document.documentElement.scrollWidth <= innerWidth && Array.from(document.querySelectorAll('.table-scroll')).every(e=>e.scrollWidth<=e.clientWidth+1)",
		),
	);
});

void test("V prvním sloupci tabulek zůstávají názvy na jednom řádku", async (t) => {
	const page = await browser.page(t, "/tables?view=genres");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 1024,
		height: 780,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.click(".layout-switch button:last-child");
	await page.wait("document.querySelectorAll('tbody th').length===51");
	const nowrap =
		"Array.from(document.querySelectorAll('tbody th')).every(el=>getComputedStyle(el).whiteSpace==='nowrap')";
	assert.ok(await page.evaluate(nowrap));
	await page.click('tbody a[href="/theory/literary-theory/fantastic"]');
	await page.wait("document.activeElement.id==='fantastic'");
	assert.ok(await page.evaluate(nowrap));
});

void test("Teorie přepíná kapitoly, vysvětlí volbu a uloží kartičku k opakování", async (t) => {
	const page = await browser.page(t, "/practice/quiz");
	const theory = ".practice-controls .filterbar button:last-child";
	const chapter = '[aria-label="Kapitola teorie"] button';
	await page.click(theory);
	await page.click(chapter + ":nth-child(2)");
	await page.click(".options button");
	await page.wait(
		"document.querySelector('[role=alert] a')?.pathname.startsWith('/theory/lexicology/')",
	);
	assert.ok(
		await page.evaluate(
			"document.querySelector('[data-slot=alert-description]').textContent.startsWith(' ')",
		),
	);
	await page.click(chapter + ":nth-child(3)");
	await page.wait("!!document.querySelector('[role=alertdialog]')");
	await page.click("[role=alertdialog] button:first-child");
	await page.wait("!!document.querySelector('.options .correct')");
	const cards = await browser.page(t, "/practice/flashcards");
	await cards.click(theory);
	await cards.click(chapter + ":last-child");
	await cards.click(".flashcard");
	await cards.wait(
		"document.querySelector('.card-tools a')?.pathname.startsWith('/theory/literary-history/')",
	);
	const title = await cards.evaluate("document.querySelector('.card-back .card-main').textContent");
	await cards.click(".card-tools button");
	await cards.wait(
		"document.querySelector('.card-tools button').getAttribute('aria-pressed')==='true'",
	);
	const saved = await browser.page(t, "/saved");
	await saved.wait("!!document.querySelector('.saved-cards .flashcard')");
	assert.equal(
		await saved.evaluate(
			"document.querySelector('.saved-cards .card-back .card-main').textContent",
		),
		title,
	);
});

void test("Přehled teorie zpřístupní definice i všechna témata na mobilu", async (t) => {
	const saved = await browser.page(t, "/saved");
	await saved.wait("!!document.querySelector('.daily-review')");
	assert.equal(
		await saved.evaluate("document.querySelector('main').innerText.includes('Rychlé definice')"),
		false,
	);

	const page = await browser.page(t, "/theory");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width: 320,
		height: 780,
		mobile: false,
		deviceScaleFactor: 1,
	});
	await page.wait("!!document.querySelector('.theory-grid article')");
	await page.click(".theory-definitions button");
	await page.wait("document.querySelectorAll('.quick-definitions dt').length===4");
	assert.ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
	await page.click(".theory-definitions button");
	await page.evaluate(
		"document.querySelectorAll('.theory-grid article button').forEach(button=>button.click())",
	);
	await page.wait("document.querySelectorAll('.theory-grid li a').length===53");
	assert.ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
	await page.evaluate("document.querySelector('.theory-grid input').focus()");
	await page.send("Input.insertText", { text: "nenalezenyvyraz" });
	await page.wait("!document.querySelector('.theory-grid article')");
	await page.click('.theory-grid [aria-label="Vymazat hledání"]');
	await page.wait("document.activeElement.matches('.theory-grid input')");
	await page.send("Input.insertText", { text: "poloprima rec" });
	await page.wait("document.querySelectorAll('.theory-grid li a').length===1");
	await page.click(".theory-grid li a");
	await page.wait("document.activeElement.id==='reported-speech'");
	assert.equal(await page.evaluate("location.pathname"), "/theory/literary-theory/reported-speech");
});
