import type { MarkedExampleProps } from "@/types";

export function MarkedExample({ text }: MarkedExampleProps) {
	return text.split("**").map((part, i) =>
		i % 2 === 1 ? (
			<mark key={i} className="rounded-sm bg-muted font-semibold text-primary">
				{part}
			</mark>
		) : (
			part
		),
	);
}
