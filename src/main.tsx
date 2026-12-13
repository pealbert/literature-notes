import { Moon, Sun } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { Library } from "@/components/Library";
import { nav, siteTitle } from "@/constants/navigation";
import { books, readMarks, readPref, savePref } from "@/lib/books";
import { readRoute } from "@/lib/routes";

import "@/index.css";

const Reader = lazy(() => import("@/components/Reader").then((m) => ({ default: m.Reader })));
const Practice = lazy(() => import("@/components/Practice").then((m) => ({ default: m.Practice })));
const Tables = lazy(() => import("@/components/Tables").then((m) => ({ default: m.Tables })));

const initialRoute = readRoute();

function App() {
	const [route, setRoute] = useState(initialRoute),
		[marks, setMarks] = useState(readMarks);
	const [dark, setDark] = useState(() =>
		readPref("theme")
			? readPref("theme") === "dark"
			: matchMedia("(prefers-color-scheme: dark)").matches,
	);

	const previousRoute = useRef(route);
	const [, page = "", id = "", section = ""] = route.split("/");
	const book = books.find((b) => b.slug === id);
	const activePage = page === "books" ? "" : page;
	const title = page === "books" ? book?.title : nav.find((n) => n.id === page)?.name;

	useEffect(() => {
		const change = () => setRoute(readRoute());

		function navigate(event: MouseEvent) {
			if (
				event.defaultPrevented ||
				event.button !== 0 ||
				event.ctrlKey ||
				event.metaKey ||
				event.shiftKey ||
				event.altKey
			)
				return;

			const link =
				event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;

			if (
				!link ||
				link.target ||
				link.hasAttribute("download") ||
				!link.getAttribute("href")?.startsWith("/") ||
				link.origin !== location.origin ||
				link.hash
			)
				return;

			event.preventDefault();

			if (link.href !== location.href) history.pushState(null, "", link.href);
			change();
		}

		document.addEventListener("click", navigate);
		window.addEventListener("popstate", change);

		return () => {
			document.removeEventListener("click", navigate);
			window.removeEventListener("popstate", change);
		};
	}, []);

	useEffect(() => {
		document.documentElement.classList.toggle("dark", dark);
	}, [dark]);

	useEffect(() => {
		document.title = page && title ? `${title} – ${siteTitle}` : siteTitle;

		if (!section) {
			window.scrollTo(0, 0);
			if (previousRoute.current !== route)
				document.getElementById("main")?.focus({ preventScroll: true });
		}

		previousRoute.current = route;
	}, [route, page, section, title]);

	function toggle(target: string) {
		const next = marks.includes(target) ? marks.filter((x) => x !== target) : [...marks, target];
		setMarks(next);
		savePref("marks", JSON.stringify(next));
	}

	return (
		<>
			<a
				href="#main"
				className="skip"
				onClick={(e) => {
					e.preventDefault();
					document.getElementById("main")?.focus();
				}}
			>
				Přejít na obsah
			</a>
			<header className="site-header">
				<div className="shell top">
					<a className="brand" href="/" aria-label="Maturitní četba – úvodní stránka">
						<img src="/favicon.svg" width={37} height={37} alt="" />
						Maturitní četba
					</a>
					<nav aria-label="Hlavní navigace">
						{nav.map(({ id: n, name, Icon }) => (
							<a
								key={n}
								aria-current={activePage === n ? (id ? "location" : "page") : undefined}
								href={"/" + n}
							>
								<Icon size={16} />
								{name}
								{n === "saved" && marks.length > 0 && (
									<b>
										<span className="sr-only">Počet uložených děl: </span>
										{marks.length}
									</b>
								)}
							</a>
						))}
					</nav>
					<button
						className="theme"
						aria-label={dark ? "Zapnout světlý režim" : "Zapnout tmavý režim"}
						onClick={() => {
							setDark(!dark);
							savePref("theme", dark ? "light" : "dark");
						}}
					>
						{dark ? <Sun size={18} /> : <Moon size={18} />}
					</button>
				</div>
			</header>
			<main id="main" tabIndex={-1} className="shell" aria-label={title}>
				<Suspense fallback={<p role="status">Načítání…</p>}>
					{page === "" || page === "saved" ? (
						<Library key={page} saved={page === "saved"} marks={marks} toggle={toggle} />
					) : page === "tables" ? (
						<Tables />
					) : page === "practice" ? (
						<Practice
							mode={id === "oral-exam" || id === "flashcards" ? id : "quiz"}
							marks={marks}
						/>
					) : page === "books" && book ? (
						<Reader
							book={book}
							section={section}
							marked={marks.includes(book.id)}
							toggle={() => toggle(book.id)}
						/>
					) : (
						<div className="empty">
							<h1>Stránka nenalezena</h1>
							<a href="/">Zpět do knihovny</a>
						</div>
					)}
				</Suspense>
			</main>
		</>
	);
}

createRoot(document.getElementById("app")!).render(<App />);
