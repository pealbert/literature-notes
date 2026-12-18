import { useEffect, useRef } from "react";

export function ScrollProgress() {
	const bar = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = bar.current;
		if (!element || CSS.supports("animation-timeline: scroll(root)")) return;

		// Follow changes in page length as results are filtered or sections expand.
		const update = () => {
			const root = document.documentElement;
			const range = root.scrollHeight - root.clientHeight;
			const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
			element.style.transform = "scaleY(" + progress + ")";
		};

		const observer = new ResizeObserver(update);
		observer.observe(document.body);
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);
		update();

		return () => {
			observer.disconnect();
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);

	return <div ref={bar} className="scroll-progress" aria-hidden="true" />;
}
