import { Skeleton } from "@/components/ui/skeleton";
import type { PageSkeletonProps } from "@/types";

function ParagraphSkeleton() {
	return (
		<div className="space-y-2.5">
			<Skeleton className="h-4" />
			<Skeleton className="h-4 w-11/12" />
			<Skeleton className="h-4 w-2/3" />
		</div>
	);
}

function ReaderSkeleton() {
	return (
		<>
			<Skeleton className="mb-4 h-5 w-24" />
			<div className="reader-layout">
				<div className="reader-contents">
					<Skeleton className="h-96" />
				</div>
				<div className="reader space-y-5">
					<Skeleton className="h-11 w-2/3" />
					<Skeleton className="h-32" />
					<ParagraphSkeleton />
					<Skeleton className="h-7 w-1/2" />
					<ParagraphSkeleton />
				</div>
			</div>
		</>
	);
}

function TablesSkeleton() {
	return (
		<>
			<Skeleton className="h-11 max-w-lg" />
			<div className="data-table divide-y divide-border">
				{[0, 1, 2, 3].map((i) => (
					<div key={i} className="grid grid-cols-3 gap-5 p-4 sm:grid-cols-5">
						<Skeleton className="h-5 w-3/4" />
						<Skeleton className="h-5" />
						<Skeleton className="h-5 w-2/3" />
						<Skeleton className="hidden h-5 sm:block" />
						<Skeleton className="hidden h-5 w-4/5 sm:block" />
					</div>
				))}
			</div>
		</>
	);
}

export function PageSkeleton({ match }: PageSkeletonProps) {
	const reader = match?.page === "books" || (match?.page === "theory" && !!match.chapter);
	return (
		<div role="status">
			<span className="sr-only">Načítání obsahu…</span>
			<div aria-hidden="true">
				{!reader && (
					<>
						<div className="page-heading">
							<Skeleton className="mb-4 h-10 w-2/3 max-w-80 sm:h-14" />
							<Skeleton className="h-5 max-w-lg" />
						</div>
						<Skeleton className="mb-4 h-10 max-w-md" />
					</>
				)}
				{reader && <ReaderSkeleton />}
				{match?.page === "tables" && <TablesSkeleton />}
				{match?.page === "practice" && (
					<>
						<Skeleton className="mb-5 h-9 max-w-lg" />
						{match.mode === "quiz" ? (
							<div className="study-panel space-y-4">
								<Skeleton className="h-4 w-1/4" />
								<Skeleton className="h-1.5" />
								<Skeleton className="h-7 w-3/4" />
								{[0, 1, 2, 3].map((i) => (
									<Skeleton key={i} className="h-12" />
								))}
							</div>
						) : (
							<div className="flashcards">
								<Skeleton className="h-80 rounded-2xl" />
								<Skeleton className="mx-auto mt-7 h-11 w-44" />
							</div>
						)}
					</>
				)}
			</div>
		</div>
	);
}
