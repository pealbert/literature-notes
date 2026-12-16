import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";

export function ToggleGroup<Value extends string>(props: ToggleGroupPrimitive.Props<Value>) {
	return <ToggleGroupPrimitive data-slot="toggle-group" className="filterbar" {...props} />;
}

export function ToggleGroupItem(props: TogglePrimitive.Props) {
	return <TogglePrimitive data-slot="toggle-group-item" {...props} />;
}
