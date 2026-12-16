import { Moon, Sun } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { Library } from "@/components/Library";
import { NotFound } from "@/components/NotFound";
import { PageSkeleton } from "@/components/PageSkeleton";
import { nav, notFoundTitle, siteTitle } from "@/constants/navigation";
import { readMarks, readPref, savePref } from "@/lib/books";
import { matchRoute } from "@/lib/routes";

import "@/index.css";

const Reader = lazy(() => import("@/components/Reader").then((m) => ({ default: m.Reader })));
const Practice = lazy(() => import("@/components/Practice").then((m) => ({ default: m.Practice })));
const Tables = lazy(() => import("@/components/Tables").then((m) => ({ default: m.Tables })));

function App() {
	const [route, setRoute] = useState(location.pathname),
		[marks, setMarks] = useState(readMarks);
	const [dark, setDark] = useState(() =>
		readPref("theme")
			? readPref("theme") === "dark"
			: matchMedia("(prefers-color-scheme: dark)").matches,
	);

	const previousRoute = useRef(route);
	const match = matchRoute(route);
	const page = match?.page;
	const section = match?.page === "books" ? match.section : undefined;
	const activePage = page === "books" ? "" : page;
	const title =
		match?.page === "books"
			? match.book.title
			: (nav.find((n) => n.id === page)?.name ?? notFoundTitle);

	useEffect(() => {
		const change = () => setRoute(location.pathname);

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
		document.title = page === "" ? siteTitle : `${title} – ${siteTitle}`;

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
								aria-current={activePage === n ? (match?.id ? "location" : "page") : undefined}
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
				<Suspense fallback={<PageSkeleton match={match} />}>
					{page === "" || page === "saved" ? (
						<Library key={page} saved={page === "saved"} marks={marks} toggle={toggle} />
					) : page === "tables" ? (
						<Tables />
					) : match?.page === "practice" ? (
						<Practice mode={match.mode} marks={marks} />
					) : match?.page === "books" ? (
						<Reader
							book={match.book}
							section={section}
							marked={marks.includes(match.book.id)}
							toggle={() => toggle(match.book.id)}
						/>
					) : (
						<NotFound path={route} />
					)}
				</Suspense>
			</main>
		</>
	);
}

createRoot(document.getElementById("app")!).render(<App />);
