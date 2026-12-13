import { ArrowLeft, BookOpen, Layers } from "lucide-react";

import { buttonVariants } from "@/constants/button";
import { notFoundTitle } from "@/constants/navigation";
import { books, bookUrl } from "@/lib/books";
import { cn } from "@/lib/utils";
import type { NotFoundProps } from "@/types";

function MissingPageArt() {
	return (
		<div className="missing-art" aria-hidden="true">
			4
			<svg viewBox="0 0 180 150" fill="none">
				<ellipse cx="90" cy="134" rx="66" ry="5" fill="currentColor" opacity=".12" />
				<g stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth="3">
					<path
						d="M22 48Q59 37 90 56Q121 37 158 48L164 121Q129 111 99 124Q90 132 81 124Q51 111 16 121Z"
						fill="currentColor"
					/>
					<path
						d="M27 41Q61 31 90 53Q119 31 153 41L159 115Q122 106 90 121Q58 106 21 115Z"
						fill="var(--pages)"
					/>
					<path
						d="M33 31Q68 28 90 51Q112 28 147 31L153 106Q119 102 90 119Q61 102 27 106Z"
						fill="var(--paper)"
					/>
					<path d="M90 51V119" />
					<path
						d="M44 50Q64 51 77 61M43 62Q62 63 77 72M42 74Q62 75 77 83M41 86Q51 86 61 89M103 61Q117 51 136 50M103 72Q118 63 137 62M103 83Q118 75 138 74M103 94Q111 89 120 88"
						opacity=".38"
						strokeWidth="2.5"
					/>
					<path
						d="M118 36Q124 33 132 32L134 73L126 67L119 76Z"
						fill="var(--ribbon)"
						strokeWidth="2"
					/>
					<path d="M89 26V13M70 29L63 19M108 29L115 19" />
				</g>
				<path
					d="M15 14L18 23L27 26L18 29L15 38L12 29L3 26L12 23ZM162 5L166 17L178 21L166 25L162 37L158 25L146 21L158 17Z"
					fill="var(--ribbon)"
				/>
			</svg>
			4
		</div>
	);
}

export function NotFound({ path = "" }: NotFoundProps) {
	const [, page, id] = path.split("/");
	const book = page === "books" ? books.find((item) => item.id === id) : undefined;

	return (
		<div className="not-found">
			<MissingPageArt />
			<h1>
				<span className="sr-only">404 – </span>
				{notFoundTitle}
			</h1>
			<p>
				{book
					? `Tahle část rozboru „${book.title}“ neexistuje. Otevři si celý rozbor a vyber si z obsahu.`
					: "Odkaz už možná neplatí nebo je v adrese překlep. Zkus najít dílo přímo v knihovně."}
			</p>
			<div className="missing-links">
				<a href="/" className={cn(buttonVariants({ size: "lg" }), "gap-2 px-4")}>
					<ArrowLeft /> Zpět do knihovny
				</a>
				<a
					href={book ? bookUrl(book) : "/practice"}
					className={cn(
						buttonVariants({ variant: "outline", size: "lg" }),
						"gap-2 border-border px-4",
					)}
				>
					{book ? (
						<>
							<BookOpen /> Otevřít rozbor
						</>
					) : (
						<>
							<Layers /> Procvičování
						</>
					)}
				</a>
			</div>
		</div>
	);
}
