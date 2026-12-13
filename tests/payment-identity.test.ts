import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyState, useApp } from "../src/lib/store";
import type { Payment } from "../src/lib/types";
import { detailSections } from "../src/lib/payments-stats";
import { ALL_BUCKETS } from "../src/lib/buckets";

const payment = (id: string, amount: number): Payment => ({
  id, amount, owner: "合成甲", receiver: "合成甲", date: "2026-11-01", source: "", remark: "",
});

test("同人同日有缺号或重号记录时，打印明细仍逐笔列出并计入小计", () => {
  const rows = [payment("same", 100), payment("same", 200), payment("", 300), payment("missing", 400)];
  Reflect.deleteProperty(rows[3], "id");
  const [section] = detailSections(rows, ALL_BUCKETS);
  assert.equal(section.count, 4);
  assert.equal(section.paidAmt, 1000);
  assert.deepEqual(section.rows.map((p) => p.amount), [300, 400, 100, 200]);
});

test("旧发放编号为空、重复或目标已离开台账时拒绝整批改删，其余记录仍可操作", () => {
  const rows = [
    payment("valid", 100),
    payment("same", 200),
    { ...payment("same", 300), owner: "合成乙", date: "2025-10-10" },
    payment("", 400),
    payment("  ", 500),
    payment("missing", 600),
  ];
  Reflect.deleteProperty(rows[5], "id");
  const oldFetch = globalThis.fetch;
  const audits: string[] = [];
  globalThis.fetch = async (url) => { audits.push(String(url)); return new Response(null, { status: 200 }); };
  try {
    useApp.getState().setAll({ ...emptyState(), payments: rows });
    const { patchPayments, removePayment, removePayments } = useApp.getState();
    const before = useApp.getState().payments;
    for (const id of ["same", "", "  ", rows[5].id, "deleted"]) {
      assert.equal(patchPayments(["valid", id], { date: "2026-12-01" }), false);
      assert.equal(removePayments(["valid", id]), false);
      assert.equal(removePayment(id), false);
      assert.equal(useApp.getState().payments, before);
    }
    assert.equal(audits.length, 0);
    assert.equal(patchPayments(["valid"], { amount: 101 }), true);
    assert.deepEqual(useApp.getState().payments, [payment("valid", 101), ...rows.slice(1)]);
    assert.equal(removePayments(["valid"]), true);
    assert.deepEqual(useApp.getState().payments, rows.slice(1));
    assert.equal(audits.length, 2);
  } finally {
    globalThis.fetch = oldFetch;
  }
});
