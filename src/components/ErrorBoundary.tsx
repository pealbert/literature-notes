import { Component, type PropsWithChildren } from "react";

import { Button } from "@/components/ui/button";

export class ErrorBoundary extends Component<PropsWithChildren> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	render() {
		if (!this.state.failed) return this.props.children;

		// A full reload picks up new asset URLs after a deployment.
		return (
			<section className="shell study-panel text-center" role="alert">
				<h2>Stránku se nepodařilo načíst.</h2>
				<p>Zkontroluj připojení k internetu a načti stránku znovu.</p>
				<Button onClick={() => window.location.reload()}>Zkusit znovu</Button>
			</section>
		);
	}
}
