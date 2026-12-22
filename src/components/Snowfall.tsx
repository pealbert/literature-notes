import { useEffect, useRef } from "react";

export default function Snowfall() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const context = canvas?.getContext("2d");
		if (!canvas || !context) return;

		// Keep the same layers of snow when the viewport changes size.
		const flakes = Array.from({ length: 180 }, () => {
			const depth = Math.random();
			return {
				x: Math.random(),
				y: Math.random(),
				phase: Math.random() * Math.PI * 2,
				radius: 0.7 + depth * 1.4,
				speed: 12 + depth * 20,
				opacity: 0.18 + depth * 0.32,
			};
		});
		let width = 0;
		let height = 0;
		let count = 0;
		let frame = 0;
		let last = 0;
		let elapsed = 0;

		const resize = () => {
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			const scale = Math.min(window.devicePixelRatio, 2);
			canvas.width = Math.round(width * scale);
			canvas.height = Math.round(height * scale);
			// Cover the entire bitmap, including the last pixel at fractional zoom.
			if (width && height) context.scale(canvas.width / width, canvas.height / height);
			context.fillStyle = getComputedStyle(canvas).color;
			count = Math.min(flakes.length, Math.ceil((width * height) / 8500));
		};

		const draw = (now: number) => {
			frame = requestAnimationFrame(draw);
			if (now - last < 1000 / 30 - 1) return;
			const delta = Math.min((now - last) / 1000, 0.1);
			last = now;
			elapsed += delta;
			context.clearRect(0, 0, width, height);

			for (let i = 0; i < count; i++) {
				const flake = flakes[i];
				flake.y = (flake.y + (flake.speed * delta) / (height + 6)) % 1;
				const drift = Math.sin(elapsed * 0.45 + flake.phase) * flake.speed * 0.65;
				const x = flake.x * width + drift;
				const edge = Math.min(x, width - x) - flake.radius;
				if (edge <= 0) continue;

				context.globalAlpha = flake.opacity * Math.min(1, edge / 8);
				context.beginPath();
				context.arc(x, flake.y * (height + 6) - 3, flake.radius, 0, 2 * Math.PI);
				context.fill();
			}
		};

		const syncVisibility = () => {
			cancelAnimationFrame(frame);
			if (document.hidden) return;
			last = performance.now();
			frame = requestAnimationFrame(draw);
		};

		resize();
		syncVisibility();
		window.addEventListener("resize", resize);
		document.addEventListener("visibilitychange", syncVisibility);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("resize", resize);
			document.removeEventListener("visibilitychange", syncVisibility);
		};
	}, []);

	return <canvas className="snowfall" ref={ref} aria-hidden="true" />;
}
