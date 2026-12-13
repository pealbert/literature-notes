import { useEffect, useState } from "react";

import type { SearchStatusProps } from "@/types";

export function SearchStatus({ label, count }: SearchStatusProps) {
	const result = `${label}: ${count}`;
	const [message, setMessage] = useState(result);

	useEffect(() => {
		const timer = setTimeout(() => setMessage(result), 300);

		return () => clearTimeout(timer);
	}, [result]);

	return (
		<span className="sr-only" role="status">
			{message}
		</span>
	);
}
