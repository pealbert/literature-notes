import { Moon, Search, Snowflake, Sun } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Library } from "@/components/Library";
import { NotFound } from "@/components/NotFound";
import { PageSkeleton } from "@/components/PageSkeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { mobileHeaderQuery, nav, notFoundTitle, siteTitle } from "@/constants/navigation";
import { storageKeys } from "@/constants/storage";
import { books, readMarks } from "@/lib/books";
import { matchRoute } from "@/lib/routes";
import { useSelection } from "@/lib/selection";
import { useFlashcardStars } from "@/lib/starred";
import { readPref, savePref } from "@/lib/storage";
import type { BookmarkNotice, LeaveQuiz } from "@/types";

import "@/index.css";

const Theory = lazy(() => import("@/components/Theory"));
const Reader = lazy(() => import("@/components/Reader").then((m) => ({ default: m.Reader })));
const Practice = lazy(() => import("@/components/Practice").then((m) => ({ default: m.Practice })));
const Tables = lazy(() => import("@/components/Tables").then((m) => ({ default: m.Tables })));
const GlobalSearch = lazy(() => import("@/components/GlobalSearch"));
const MobileMenu = lazy(() => import("@/components/MobileMenu"));
// A missing decorative chunk should never interrupt reading or practice.
const Snowfall = lazy(() =>
	import("@/components/Snowfall").catch(() => ({ default: () => <></> })),
);
const Toaster = lazy(() => import("@/components/ui/sonner"));
const mobileHeader = matchMedia(mobileHeaderQuery);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function currentRoute() {
	return location.pathname + location.search;
}

function leavesQuiz(path: string) {
	const target = matchRoute(path);
	return target?.page !== "practice" || target.mode !== "quiz";
}

function App() {
	const [route, setRoute] = useState(currentRoute);
	const { ids, update } = useSelection(storageKeys.marks, readMarks);
	const marks = [...ids];
	const [notice, setNotice] = useState<BookmarkNotice | null>(null);
	const stars = useFlashcardStars();
	const savedCount = marks.length + stars.ids.size;
	const [mobile, setMobile] = useState(mobileHeader.matches);
	const [menuOpen, setMenuOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const [searchRevision, setSearchRevision] = useState(0);
	const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
	const [snow, setSnow] = useState(() => readPref(storageKeys.snowfall) === "true");
	const [reduceMotion, setReduceMotion] = useState(reducedMotion.matches);
	const snowing = dark && snow && !reduceMotion;

	const previousRoute = useRef(route);
	const leaveQuiz = useRef<LeaveQuiz | null>(null);
	const position = useRef<number>(history.state?.position ?? 0);
	const themeLabel = dark ? "Zapnout světlý režim" : "Zapnout tmavý režim";
	const [pathname, search = ""] = route.split("?");
	const match = matchRoute(pathname);
	const page = match?.page;
	const section = match?.page === "books" || match?.page === "theory" ? match.section : undefined;
	const activePage = page === "books" ? "" : page;
	const title =
		match?.page === "books"
			? match.book.title
			: match?.page === "theory" && match.chapter
				? match.chapter.title
				: (nav.find((n) => n.id === page)?.name ?? notFoundTitle);

	function navigateTo(href: string, fromSearch = false) {
		setMenuOpen(false);
		setSearchOpen(false);
		const destination = new URL(href, location.href);
		function proceed() {
			if (destination.href !== location.href) {
				position.current++;
				history.pushState({ position: position.current }, "", destination);
			} else if (fromSearch) {
				setSearchRevision((value) => value + 1);
				window.scrollTo(0, 0);
			}
			setRoute(currentRoute());
		}
		if (leaveQuiz.current && leavesQuiz(destination.pathname)) {
			leaveQuiz.current(proceed);
		} else proceed();
	}

	useEffect(() => {
		function resizeHeader() {
			setMobile(mobileHeader.matches);
			setMenuOpen(false);
		}

		let confirmed = false;
		const change = () => {
			setMenuOpen(false);
			setSearchOpen(false);
			const next: number = history.state?.position ?? 0;
			const delta = next - position.current;
			// popstate runs after the browser has already changed the address.
			if (delta && !confirmed && leaveQuiz.current && leavesQuiz(location.pathname)) {
				history.go(-delta);
				leaveQuiz.current(() => {
					confirmed = true;
					history.go(delta);
				});
				return;
			}
			confirmed = false;
			position.current = next;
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

			navigateTo(link.href);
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
		const syncMotion = () => setReduceMotion(reducedMotion.matches);
		reducedMotion.addEventListener("change", syncMotion);
		return () => reducedMotion.removeEventListener("change", syncMotion);
	}, []);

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
		const book = books.find((item) => item.id === target);
		if (!book) return;
		const added = !marks.includes(target);
		update(target, added);
		setNotice({ id: target, title: book.title, added, undo: () => update(target, !added) });
	}

	function toggleSnow() {
		if (reduceMotion) return;
		setSnow(!snow);
		savePref(storageKeys.snowfall, String(!snow));
	}

	const motionHint = "V systému máš zapnuté omezení pohybu.";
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
						{dark && !mobile && (
							<Tooltip>
								<TooltipTrigger
									className="snow-toggle"
									aria-label="Sněžení"
									aria-pressed={snowing}
									aria-disabled={reduceMotion}
									onClick={toggleSnow}
								>
									<Snowflake size={18} />
								</TooltipTrigger>
								<TooltipContent side="bottom">
									{reduceMotion ? motionHint : snowing ? "Vypnout sněžení" : "Zapnout sněžení"}
								</TooltipContent>
							</Tooltip>
						)}
						<Tooltip>
							<TooltipTrigger
								className="theme"
								aria-label={themeLabel}
								onClick={() => {
									setDark(!dark);
									savePref(storageKeys.theme, dark ? "light" : "dark");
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
									{dark && (
										<div className="snow-setting">
											<button
												type="button"
												role="switch"
												aria-checked={snowing}
												disabled={reduceMotion}
												onClick={toggleSnow}
											>
												<Snowflake size={20} aria-hidden="true" />
												Sněžení
												<span aria-hidden="true" />
											</button>
											{reduceMotion && <p>{motionHint}</p>}
										</div>
									)}
								</MobileMenu>
							</Suspense>
						)}
					</div>
				</div>
			</header>
			{snowing && (
				<Suspense fallback={null}>
					<Snowfall />
				</Suspense>
			)}
			<main id="main" tabIndex={-1} className="shell" aria-label={title}>
				<ErrorBoundary key={page}>
					<Suspense fallback={<PageSkeleton match={match} />}>
						{page === "" || page === "saved" ? (
							<Library
								key={page}
								saved={page === "saved"}
								marks={marks}
								toggle={toggle}
								stars={stars}
							/>
						) : match?.page === "theory" ? (
							<Theory
								key={searchRevision + (match.id ?? "")}
								chapter={match.chapter}
								mobile={mobile}
								section={section}
							/>
						) : page === "tables" ? (
							<Tables key={searchRevision + route} search={search} mobile={mobile} />
						) : match?.page === "practice" ? (
							<Practice
								key={search}
								bookId={new URLSearchParams(search).get("book")}
								mode={match.mode}
								marks={marks}
								stars={stars}
								leaveQuiz={leaveQuiz}
							/>
						) : match?.page === "books" ? (
							<Reader
								key={match.book.id}
								book={match.book}
								section={section}
								detail={Number(new URLSearchParams(search).get("detail"))}
								marked={marks.includes(match.book.id)}
								toggle={() => toggle(match.book.id)}
							/>
						) : (
							<NotFound path={pathname} />
						)}
					</Suspense>
				</ErrorBoundary>
			</main>
			<Suspense fallback={null}>
				{searchOpen && (
					<GlobalSearch
						onClose={() => setSearchOpen(false)}
						onNavigate={(href) => navigateTo(href, true)}
					/>
				)}
			</Suspense>
			<Suspense fallback={null}>{notice && <Toaster notice={notice} dark={dark} />}</Suspense>
		</>
	);
}

createRoot(document.getElementById("app")!).render(
	<TooltipProvider>
		<ErrorBoundary>
			<App />
		</ErrorBoundary>
	</TooltipProvider>,
);
