import { Moon, Search, Sun } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { Library } from "@/components/Library";
import { NotFound } from "@/components/NotFound";
import { PageSkeleton } from "@/components/PageSkeleton";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { mobileHeaderQuery, nav, notFoundTitle, siteTitle } from "@/constants/navigation";
import { books, readMarks, readPref, savePref } from "@/lib/books";
import { matchRoute } from "@/lib/routes";
import { useFlashcardStars } from "@/lib/starred";
import type { BookmarkNotice } from "@/types";

import "@/index.css";

const Reader = lazy(() => import("@/components/Reader").then((m) => ({ default: m.Reader })));
const Practice = lazy(() => import("@/components/Practice").then((m) => ({ default: m.Practice })));
const Tables = lazy(() => import("@/components/Tables").then((m) => ({ default: m.Tables })));
const GlobalSearch = lazy(() => import("@/components/GlobalSearch"));
const MobileMenu = lazy(() => import("@/components/MobileMenu"));
const Toaster = lazy(() => import("@/components/ui/sonner"));
const mobileHeader = matchMedia(mobileHeaderQuery);

function currentRoute() {
	return location.pathname + location.search;
}

function App() {
	const [route, setRoute] = useState(currentRoute),
		[marks, setMarks] = useState(readMarks);
	const [notice, setNotice] = useState<BookmarkNotice | null>(null);
	const stars = useFlashcardStars();
	const savedCount = marks.length + stars.ids.size;
	const [mobile, setMobile] = useState(mobileHeader.matches);
	const [menuOpen, setMenuOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const [searchRevision, setSearchRevision] = useState(0);
	const [dark, setDark] = useState(() =>
		readPref("theme")
			? readPref("theme") === "dark"
			: matchMedia("(prefers-color-scheme: dark)").matches,
	);

	const previousRoute = useRef(route);
	const themeLabel = dark ? "Zapnout světlý režim" : "Zapnout tmavý režim";
	const [pathname, search = ""] = route.split("?");
	const match = matchRoute(pathname);
	const page = match?.page;
	const section = match?.page === "books" ? match.section : undefined;
	const activePage = page === "books" ? "" : page;
	const title =
		match?.page === "books"
			? match.book.title
			: (nav.find((n) => n.id === page)?.name ?? notFoundTitle);

	useEffect(() => {
		function resizeHeader() {
			setMobile(mobileHeader.matches);
			setMenuOpen(false);
		}

		const change = () => {
			setMenuOpen(false);
			setSearchOpen(false);
			setRoute(currentRoute());
		};

		function shortcut(event: KeyboardEvent) {
			if (
				event.key.toLowerCase() !== "k" ||
				!(event.ctrlKey || event.metaKey) ||
				event.altKey ||
				event.repeat ||
				event.isComposing
			)
				return;
			event.preventDefault();
			if (!document.querySelector('[role="alertdialog"], [data-slot="sheet-content"]')) {
				setSearchOpen((open) => !open);
			}
		}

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

		mobileHeader.addEventListener("change", resizeHeader);
		document.addEventListener("click", navigate);
		document.addEventListener("keydown", shortcut);
		window.addEventListener("popstate", change);

		return () => {
			mobileHeader.removeEventListener("change", resizeHeader);
			document.removeEventListener("click", navigate);
			document.removeEventListener("keydown", shortcut);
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

	useEffect(() => {
		if (notice) savePref("marks", JSON.stringify(marks));
	}, [marks, notice]);

	function toggle(target: string) {
		const book = books.find((item) => item.id === target);
		if (!book) return;
		const added = !marks.includes(target);
		function update(include: boolean) {
			setMarks((current) =>
				current.includes(target) === include
					? current
					: include
						? [...current, target]
						: current.filter((id) => id !== target),
			);
		}
		update(added);
		setNotice({ id: target, title: book.title, added, undo: () => update(!added) });
	}

	const navigation = (
		<nav aria-label="Hlavní navigace" className="site-nav">
			{nav.map(({ id, name, Icon }) => (
				<a
					key={id}
					aria-current={activePage === id ? (match?.id ? "location" : "page") : undefined}
					href={"/" + id}
				>
					<Icon size={16} />
					{name}
					{id === "saved" && savedCount > 0 && (
						<b>
							<span className="sr-only">Počet uložených děl a kartiček: </span>
							{savedCount}
						</b>
					)}
				</a>
			))}
		</nav>
	);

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
			<ScrollProgress />
			<header className="site-header">
				<div className="shell top">
					<a className="brand" href="/" aria-label="Maturitní četba – úvodní stránka">
						<img src="/favicon.svg" width={37} height={37} alt="" />
						Maturitní četba
					</a>
					{!mobile && navigation}
					<div className="header-actions">
						<button
							className="open-search"
							aria-label="Hledat na webu"
							aria-haspopup="dialog"
							aria-keyshortcuts="Control+k Meta+k"
							onClick={() => setSearchOpen(true)}
						>
							<Search size={17} />
							<kbd>Ctrl K</kbd>
						</button>
						<Tooltip>
							<TooltipTrigger
								className="theme"
								aria-label={themeLabel}
								onClick={() => {
									setDark(!dark);
									savePref("theme", dark ? "light" : "dark");
								}}
							>
								{dark ? <Sun size={18} /> : <Moon size={18} />}
							</TooltipTrigger>
							<TooltipContent side="bottom">{themeLabel}</TooltipContent>
						</Tooltip>
						{mobile && (
							<Suspense fallback={<span className="size-8.75" />}>
								<MobileMenu open={menuOpen} onOpenChange={setMenuOpen}>
									{navigation}
								</MobileMenu>
							</Suspense>
						)}
					</div>
				</div>
			</header>
			<main id="main" tabIndex={-1} className="shell" aria-label={title}>
				<Suspense fallback={<PageSkeleton match={match} />}>
					{page === "" || page === "saved" ? (
						<Library
							key={page}
							saved={page === "saved"}
							marks={marks}
							toggle={toggle}
							stars={stars}
						/>
					) : page === "tables" ? (
						<Tables key={searchRevision + route} search={search} mobile={mobile} />
					) : match?.page === "practice" ? (
						<Practice mode={match.mode} marks={marks} stars={stars} />
					) : match?.page === "books" ? (
						<Reader
							book={match.book}
							section={section}
							marked={marks.includes(match.book.id)}
							toggle={() => toggle(match.book.id)}
						/>
					) : (
						<NotFound path={pathname} />
					)}
				</Suspense>
			</main>
			<Suspense fallback={null}>
				{searchOpen && (
					<GlobalSearch
						onClose={() => setSearchOpen(false)}
						onNavigate={(href) => {
							if (href !== currentRoute()) history.pushState(null, "", href);
							else {
								// Reapply a search even if the user changed filters at the same URL.
								setSearchRevision((value) => value + 1);
								window.scrollTo(0, 0);
							}
							setSearchOpen(false);
							setRoute(currentRoute());
						}}
					/>
				)}
			</Suspense>
			<Suspense fallback={null}>{notice && <Toaster notice={notice} dark={dark} />}</Suspense>
		</>
	);
}

createRoot(document.getElementById("app")!).render(
	<TooltipProvider>
		<App />
	</TooltipProvider>,
);
