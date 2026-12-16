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
			<div className="reader space-y-5">
				<Skeleton className="h-3 w-1/3" />
				<Skeleton className="h-11 w-2/3" />
				<ParagraphSkeleton />
				<Skeleton className="h-9 w-36" />
				<div className="reader-contents">
					<Skeleton className="h-6 w-40" />
				</div>
				<Skeleton className="h-7 w-1/2" />
				<ParagraphSkeleton />
			</div>
		</>
	);
}

function TablesSkeleton() {
	return (
		<>
			<div className="table-guide">
				{[0, 1].map((i) => (
					<div key={i}>
						<Skeleton className="mb-3 h-5 w-1/3" />
						<ParagraphSkeleton />
					</div>
				))}
			</div>
			<Skeleton className="h-11 max-w-lg" />
			<Skeleton className="mt-4 h-8 max-w-sm" />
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
	return (
		<div role="status">
			<span className="sr-only">Načítání obsahu…</span>
			<div aria-hidden="true">
				{match?.page !== "books" && (
					<>
						<div className="page-heading">
							<Skeleton className="mb-4 h-10 w-2/3 max-w-80 sm:h-14" />
							<Skeleton className="h-5 max-w-lg" />
						</div>
						<Skeleton className="mb-4 h-10 max-w-md" />
					</>
				)}
				{match?.page === "books" && <ReaderSkeleton />}
				{match?.page === "tables" && <TablesSkeleton />}
				{match?.page === "practice" && (
					<>
						<Skeleton className="mb-5 h-9 max-w-lg" />
						<div className="study-panel space-y-4">
							<Skeleton className="h-4 w-1/4" />
							<Skeleton className="h-1.5" />
							<Skeleton className="h-7 w-3/4" />
							{match.mode === "quiz" ? (
								[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)
							) : (
								<Skeleton className="h-10 w-40" />
							)}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
