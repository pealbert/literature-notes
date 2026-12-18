import { menuSwipe } from "@/constants/navigation";
import type { MenuDrag } from "@/types";

export function menuProgress(drag: MenuDrag, x: number) {
	const offset = (drag.start.clientX - x) / drag.width;
	return Math.max(0, Math.min(1, (drag.wasOpen ? 1 : 0) + offset));
}

export function snapMenuOpen(drag: MenuDrag, x: number, time: number) {
	const progress = menuProgress(drag, x);
	const flick =
		time - drag.lastTime <= menuSwipe.flickWindow &&
		Math.abs(drag.velocity) >= menuSwipe.flickSpeed &&
		Math.abs(drag.start.clientX - x) >= menuSwipe.flickDistance;

	return flick ? drag.velocity > 0 : progress >= 0.5;
}
