import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Bho9H7R5.js";
import { V as __toESM, c as require_jsx_runtime } from "../server.js";
require_jsx_runtime();
var $$splitComponentImporter = () => import("./expenses-BC8yCqON.js");
const Route = createFileRoute("/expenses")({
	validateSearch: (search) => {
		const origin = search.sourceBook === void 0 ? {} : { sourceBook: typeof search.sourceBook === "string" ? search.sourceBook : "" };
		if (typeof search.payoutBatch === "string" && search.payoutBatch.trim()) return {
			...origin,
			payoutBatch: search.payoutBatch
		};
		if (typeof search.expenseId === "string" && search.expenseId.trim()) return {
			...origin,
			expenseId: search.expenseId
		};
		return {};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
export { Route as t };
