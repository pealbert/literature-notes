import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

export function Toggle(props: TogglePrimitive.Props) {
	return <TogglePrimitive data-slot="toggle" {...props} />;
}
