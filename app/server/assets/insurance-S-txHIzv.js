import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Bho9H7R5.js";
var $$splitComponentImporter = () => import("./insurance-RU1lpgzT.js");
const Route = createFileRoute("/insurance")({
	validateSearch: (search) => {
		if (typeof search.policyId !== "string" || !search.policyId.trim()) return {};
		return {
			policyId: search.policyId,
			policyBook: typeof search.policyBook === "string" ? search.policyBook : void 0
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
export { Route as t };
