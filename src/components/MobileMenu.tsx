import { Menu } from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { menuSwipe } from "@/constants/navigation";
import { menuProgress, snapMenuOpen } from "@/lib/menu-swipe";
import type { MenuDrag, MobileMenuProps } from "@/types";

export default function MobileMenu({ open, onOpenChange, children }: MobileMenuProps) {
	const openedAt = useRef(location.href);
	const panel = useRef<HTMLDivElement>(null);
	const backdrop = useRef<HTMLDivElement>(null);
	const drag = useRef<MenuDrag | null>(null);

	const changeOpen = useCallback(
		(next: boolean) => {
			if (next) openedAt.current = location.href;
			onOpenChange(next);
		},
		[onOpenChange],
	);

	const resetDrag = useCallback(() => {
		drag.current = null;
		if (panel.current) {
			panel.current.style.transition = "";
			panel.current.style.translate = "";
		}
		if (backdrop.current) {
			backdrop.current.style.transition = "";
			backdrop.current.style.opacity = "";
		}
	}, []);

	useLayoutEffect(() => {
		if (!open) resetDrag();
	}, [open, resetDrag]);

	const startDrag = useEffectEvent((event: TouchEvent) => {
		if (event.touches.length !== 1 || !(event.target instanceof Element)) return;

		const touch = event.touches[0];
		if (open) {
			if (!event.target.closest("[data-navigation]")) return;
		} else {
			if (touch.clientX < window.innerWidth - menuSwipe.edge) return;

			// Browsers can retarget a touch in the margin to a nearby button.
			const origin = document.elementFromPoint(touch.clientX, touch.clientY);
			if (
				origin?.closest(".flashcard, .table-scroll, [data-slot='slider'], input, textarea") ||
				document.querySelector('[role="dialog"], [role="alertdialog"]')
			)
				return;
		}

		drag.current = {
			start: touch,
			wasOpen: open,
			width: 0,
			lastX: touch.clientX,
			lastTime: event.timeStamp,
			velocity: 0,
		};
	});

	useEffect(() => {
		function cancel() {
			document.removeEventListener("touchmove", move);
			const current = drag.current;
			if (!current) return;
			resetDrag();
			if (!current.wasOpen && current.width) changeOpen(false);
		}

		function begin(event: TouchEvent) {
			cancel();
			startDrag(event);
			if (drag.current) {
				document.addEventListener("touchmove", move, { passive: false, signal: controller.signal });
			}
		}

		function move(event: TouchEvent) {
			const current = drag.current;
			if (!current || event.timeStamp < current.lastTime) return;
			const touch = event.touches[0];
			if (event.touches.length !== 1 || touch.identifier !== current.start.identifier)
				return cancel();

			if (!current.width) {
				const dx = touch.clientX - current.start.clientX;
				const dy = Math.abs(touch.clientY - current.start.clientY);
				if (Math.max(Math.abs(dx), dy) < menuSwipe.startDistance) return;
				if ((current.wasOpen ? dx : -dx) <= dy * menuSwipe.horizontalRatio) return cancel();

				// Mount once before measuring. Subsequent moves only update the two animated styles.
				if (!current.wasOpen) flushSync(() => changeOpen(true));
				if (!panel.current || !backdrop.current) return cancel();
				current.width = panel.current.offsetWidth;
				panel.current.style.transition = "none";
				backdrop.current.style.transition = "none";
			}

			if (event.cancelable) event.preventDefault();
			const elapsed = event.timeStamp - current.lastTime;
			if (elapsed > 0) current.velocity = (current.lastX - touch.clientX) / elapsed;
			current.lastX = touch.clientX;
			current.lastTime = event.timeStamp;

			const progress = menuProgress(current, touch.clientX);
			if (panel.current) panel.current.style.translate = (1 - progress) * 100 + "%";
			if (backdrop.current) backdrop.current.style.opacity = String(progress);
		}

		function finish(event: TouchEvent) {
			document.removeEventListener("touchmove", move);
			const current = drag.current;
			if (!current) return;
			const touch = event.changedTouches[0];
			if (!current.width || event.touches.length || touch.identifier !== current.start.identifier)
				return cancel();

			resetDrag();
			changeOpen(snapMenuOpen(current, touch.clientX, event.timeStamp));
		}

		const controller = new AbortController();
		const options = { passive: true, signal: controller.signal };
		document.addEventListener("touchstart", begin, options);
		document.addEventListener("touchend", finish, options);
		document.addEventListener("touchcancel", cancel, options);
		window.addEventListener("resize", cancel, options);

		return () => controller.abort();
	}, [changeOpen, resetDrag]);

	return (
		<Sheet open={open} onOpenChange={changeOpen}>
			<SheetTrigger className="open-menu" aria-label="Otevřít menu">
				<Menu size={19} />
			</SheetTrigger>
			<SheetContent
				ref={panel}
				backdropRef={backdrop}
				closeLabel="Zavřít menu"
				data-navigation=""
				finalFocus={() => openedAt.current === location.href}
			>
				<SheetTitle>Menu</SheetTitle>
				{children}
			</SheetContent>
		</Sheet>
	);
}
