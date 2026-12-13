var viewPermissions = {
	export: [
		"people.view",
		"attendance.view",
		"payments.view",
		"expenses.view",
		"contracts.view",
		"insurance.view"
	],
	"people-export": ["people.view"],
	"attendance-export": [
		"people.view",
		"attendance.view",
		"payments.view"
	],
	"payment-export": ["people.view", "payments.view"],
	"contract-export": ["contracts.view"],
	"expense-export": ["expenses.view"]
};
function filePermissions(kind) {
	if (kind.endsWith("-template")) return ["import.use"];
	return ["export.use", ...viewPermissions[kind] || []];
}
export { filePermissions as t };
