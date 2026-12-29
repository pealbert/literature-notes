import { useEffect, useRef, useState } from "react";

import type { BookSection } from "@/types";

export function readingIndex(tops: number[], height: number, remaining: number) {
	// A short final section may never reach the reading line.
	if (remaining <= 1) return tops.length - 1;

	const line = Math.min(height / 4, 160);
	return Math.max(
		0,
		tops.findLastIndex((top) => top <= line),
	);
}

export function useReadingSection(sections: BookSection[]) {
	const article = useRef<HTMLElement>(null);
	const [current, setCurrent] = useState(sections[0].id);

	useEffect(() => {
		const reader = article.current;
		if (!reader) return;

		const headings = Array.from(reader.querySelectorAll("h2[id]"));
		const update = () => {
			const { scrollHeight, clientHeight } = document.documentElement;
			const tops = headings.map((heading) => heading.getBoundingClientRect().top);
			const index = readingIndex(tops, clientHeight, scrollHeight - clientHeight - window.scrollY);
			setCurrent(headings[index].id);
		};

		const observer = new ResizeObserver(update);
		observer.observe(reader);
		window.addEventListener("scroll", update);
		window.addEventListener("resize", update);
		return () => {
			observer.disconnect();
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, [sections]);

	return { article, current };
}
