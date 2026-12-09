import { BookOpen, LibraryBig, Bookmark, Sun, Moon, Layers, Table2 } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { Library } from "./components/Library";
import { books, readMarks, readPref, savePref } from "./lib/books";
const Reader = lazy(() => import("./components/Reader").then((m) => ({ default: m.Reader })));
const Practice = lazy(() => import("./components/Practice").then((m) => ({ default: m.Practice })));
const Tables = lazy(() => import("./components/Tables").then((m) => ({ default: m.Tables })));
import "./index.css";
const nav = [
	{ id: "", name: "Knihovna", Icon: LibraryBig },
	{ id: "cviceni", name: "Procvičování", Icon: Layers },
	{ id: "tabulky", name: "Tabulky", Icon: Table2 },
	{ id: "ulozene", name: "K zopakování", Icon: Bookmark },
];
function App() {
	const [route, setRoute] = useState(location.hash),
		[marks, setMarks] = useState(readMarks);
	const [dark, setDark] = useState(() =>
		readPref("theme")
			? readPref("theme") === "dark"
			: matchMedia("(prefers-color-scheme: dark)").matches,
	);
	const [, page = "", id = "", section = ""] = route.replace(/^#/, "").split("/");
	const book = books.find((b) => b.id === id);
	useEffect(() => {
		const change = () => setRoute(location.hash);
		addEventListener("hashchange", change);
		return () => removeEventListener("hashchange", change);
	}, []);
	useEffect(() => {
		document.documentElement.classList.toggle("dark", dark);
	}, [dark]);
	useEffect(() => {
		if (!section) window.scrollTo(0, 0);
		document.title =
			(page === "kniha" ? book?.title : nav.find((n) => n.id === page)?.name) || "Maturitní četba";
		document.title += " · Maturitní četba";
	}, [page, id, section, book]);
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
					<a className="brand" href="#/">
						<span>
							<BookOpen size={22} />
						</span>
						Maturitní četba
					</a>
					<nav aria-label="Hlavní navigace">
						{nav.map(({ id: n, name, Icon }) => (
							<a
								key={n}
								className={page === n || (page === "kniha" && n === "") ? "active" : ""}
								href={"#/" + n}
							>
								<Icon size={16} />
								{name}
								{n === "ulozene" && marks.length > 0 && <b>{marks.length}</b>}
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
			<main id="main" tabIndex={-1} className="shell">
				<Suspense fallback={<p role="status">Načítání…</p>}>
					{page === "" || page === "ulozene" ? (
						<Library key={page} saved={page === "ulozene"} marks={marks} toggle={toggle} />
					) : page === "tabulky" ? (
						<Tables />
					) : page === "cviceni" ? (
						<Practice mode={id === "los" || id === "karty" ? id : "test"} marks={marks} />
					) : page === "kniha" && book ? (
						<Reader
							book={book}
							section={section}
							marked={marks.includes(id)}
							toggle={() => toggle(id)}
						/>
					) : (
						<div className="empty">
							<h1>Stránka nenalezena</h1>
							<a href="#/">Zpět do knihovny</a>
						</div>
					)}
				</Suspense>
			</main>
		</>
	);
}
createRoot(document.getElementById("app")!).render(<App />);
