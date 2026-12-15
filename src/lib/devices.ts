import { deviceGroups, devices } from "@/constants/devices";
import { fold } from "@/lib/books";
import type { DeviceFilter } from "@/types";

export function searchDevices(query: string, filter: DeviceFilter = "all") {
	const term = fold(query.trim());

	return devices.filter(({ name, group, description, example, effect }) => {
		if (filter === "tropes" && group !== "trope") return false;
		if (filter === "figures" && group === "trope") return false;

		return [name, deviceGroups[group], description, example.replaceAll("**", ""), effect].some(
			(value) => fold(value).includes(term),
		);
	});
}
