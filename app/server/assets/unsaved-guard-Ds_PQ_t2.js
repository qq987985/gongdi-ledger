import { F as require_react, V as __toESM, o as useRouter } from "../server.js";
import { A as hasUnsavedChanges, D as armUnsaved, O as clearUnsaved, c as hasPendingLedgerSave, j as subscribeUnsaved, k as confirmLeaveUnsaved, x as subscribeLedgerContext } from "./nas-sync-CSfE_9EP.js";
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function _resolveBlockerOpts(opts, condition) {
	if (opts === void 0) return {
		shouldBlockFn: () => true,
		withResolver: false
	};
	if ("shouldBlockFn" in opts) return opts;
	if (typeof opts === "function") {
		const shouldBlock$1 = Boolean(condition ?? true);
		const _customBlockerFn$1 = async () => {
			if (shouldBlock$1) return await opts();
			return false;
		};
		return {
			shouldBlockFn: _customBlockerFn$1,
			enableBeforeUnload: shouldBlock$1,
			withResolver: false
		};
	}
	const shouldBlock = Boolean(opts.condition ?? true);
	const fn = opts.blockerFn;
	const _customBlockerFn = async () => {
		if (shouldBlock && fn !== void 0) return await fn();
		return shouldBlock;
	};
	return {
		shouldBlockFn: _customBlockerFn,
		enableBeforeUnload: shouldBlock,
		withResolver: fn === void 0
	};
}
function useBlocker(opts, condition) {
	const { shouldBlockFn, enableBeforeUnload = true, disabled = false, withResolver = false } = _resolveBlockerOpts(opts, condition);
	const router = useRouter();
	const { history } = router;
	const [resolver, setResolver] = import_react.useState({
		status: "idle",
		current: void 0,
		next: void 0,
		action: void 0,
		proceed: void 0,
		reset: void 0
	});
	import_react.useEffect(() => {
		const blockerFnComposed = async (blockerFnArgs) => {
			function getLocation(location) {
				const parsedLocation = router.parseLocation(location);
				const [, rawParams, foundRoute] = router.getMatchedRoutes(parsedLocation.pathname);
				if (foundRoute === void 0) return {
					routeId: "__notFound__",
					fullPath: parsedLocation.pathname,
					pathname: parsedLocation.pathname,
					params: rawParams,
					search: router.options.parseSearch(location.search)
				};
				return {
					routeId: foundRoute.id,
					fullPath: foundRoute.fullPath,
					pathname: parsedLocation.pathname,
					params: rawParams,
					search: router.options.parseSearch(location.search)
				};
			}
			const current = getLocation(blockerFnArgs.currentLocation);
			const next = getLocation(blockerFnArgs.nextLocation);
			if (current.routeId === "__notFound__" && next.routeId !== "__notFound__") return false;
			const shouldBlock = await shouldBlockFn({
				action: blockerFnArgs.action,
				current,
				next
			});
			if (!withResolver) return shouldBlock;
			if (!shouldBlock) return false;
			const canNavigateAsync = await new Promise((resolve) => {
				setResolver({
					status: "blocked",
					current,
					next,
					action: blockerFnArgs.action,
					proceed: () => resolve(false),
					reset: () => resolve(true)
				});
			});
			setResolver({
				status: "idle",
				current: void 0,
				next: void 0,
				action: void 0,
				proceed: void 0,
				reset: void 0
			});
			return canNavigateAsync;
		};
		return disabled ? void 0 : history.block({
			blockerFn: blockerFnComposed,
			enableBeforeUnload
		});
	}, [
		shouldBlockFn,
		enableBeforeUnload,
		disabled,
		withResolver,
		history,
		router
	]);
	return resolver;
}
function useUnsavedChanges(dirty, message, enabled = true) {
	const armed = Boolean(dirty && enabled);
	const token = import_react.useMemo(() => ({}), []);
	import_react.useEffect(() => {
		if (!armed) return;
		armUnsaved(token, message);
		return () => clearUnsaved(token);
	}, [
		armed,
		message,
		token
	]);
}
function useUnsavedNavigation() {
	const editing = import_react.useSyncExternalStore(subscribeUnsaved, hasUnsavedChanges, () => false);
	const saving = import_react.useSyncExternalStore(subscribeLedgerContext, hasPendingLedgerSave, () => false);
	useBlocker({
		shouldBlockFn: () => hasUnsavedChanges() && !confirmLeaveUnsaved(),
		enableBeforeUnload: () => hasUnsavedChanges() || hasPendingLedgerSave(),
		disabled: !(editing || saving)
	});
}
export { useUnsavedNavigation as n, useUnsavedChanges as t };
