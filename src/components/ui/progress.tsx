import { Progress as ProgressPrimitive } from "@base-ui/react/progress";

export function Progress({ children, ...props }: ProgressPrimitive.Root.Props) {
	return (
		<ProgressPrimitive.Root data-slot="progress" {...props}>
			{children}
			<ProgressPrimitive.Track data-slot="progress-track" className="track">
				<ProgressPrimitive.Indicator data-slot="progress-indicator" className="h-full bg-primary" />
			</ProgressPrimitive.Track>
		</ProgressPrimitive.Root>
	);
}
