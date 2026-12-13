import { legacyPaths, sectionSlugs } from "@/constants/routes";

export function canonicalPath(path: string) {
	const legacyPath = path.replace(/\/$/, "");
	const redirect = legacyPaths.get(legacyPath);
	if (redirect) return redirect;

	const [, page, id, section, extra] = legacyPath.split("/");
	if ((page !== "kniha" && page !== "books") || !id || extra !== undefined) return path;

	return `/books/${id}` + (section ? "/" + (sectionSlugs.get(section) ?? section) : "");
}

// Update shared URLs and older hash links without adding a history entry.
export function readRoute() {
	const { pathname, search, hash } = location;
	const hashPath = pathname === "/" && /^#\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(hash);
	const path = canonicalPath(hashPath ? hash.slice(1) : pathname);

	if (hashPath || path !== pathname) {
		history.replaceState(history.state, "", path + search + (hashPath ? "" : hash));
	}

	return path;
}
