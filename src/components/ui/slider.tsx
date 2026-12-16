import { Slider as SliderPrimitive } from "@base-ui/react/slider";

import { cn } from "@/lib/utils";

export function Slider({
	className,
	children,
	"aria-valuetext": valueText,
	"aria-describedby": description,
	...props
}: SliderPrimitive.Root.Props<number>) {
	return (
		<SliderPrimitive.Root
			className={cn("slider min-w-0 flex-1", className)}
			data-slot="slider"
			thumbAlignment="edge"
			{...props}
		>
			<SliderPrimitive.Control className="relative flex h-11 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-default data-disabled:opacity-60">
				<SliderPrimitive.Track
					data-slot="slider-track"
					className="relative h-5 w-full overflow-hidden rounded-full bg-border"
				>
					<SliderPrimitive.Indicator data-slot="slider-range" className="h-full bg-primary" />
					{children}
				</SliderPrimitive.Track>
				<SliderPrimitive.Thumb
					data-slot="slider-thumb"
					aria-valuetext={valueText}
					aria-describedby={description}
					className="block size-6 shrink-0 rounded-full bg-white shadow-sm ring-1 ring-black/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring forced-colors:border"
				/>
			</SliderPrimitive.Control>
		</SliderPrimitive.Root>
	);
}
