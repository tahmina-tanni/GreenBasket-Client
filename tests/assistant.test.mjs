import assert from "node:assert/strict";
import { test } from "node:test";
import { toChatProblem, toHistory } from "../src/lib/assistant.ts";

test("only the latest messages are sent, without products or ids", () => {
  const turns = Array.from({ length: 14 }, (_, id) => ({
    id,
    role: id % 2 ? "assistant" : "user",
    content: id === 13 ? "x".repeat(3000) : `message ${id}`,
    products: [{ id: "p1" }],
  }));
  const history = toHistory(turns);
  assert.equal(history.length, 10);
  assert.deepEqual(history[0], { role: "user", content: "message 4" });
  assert.equal(history[9].content.length, 2000);
});

test("trying again is offered only when it can help", () => {
  const limited = toChatProblem(429, "RATE_LIMITED", "Limit reached");
  assert.deepEqual(limited, { message: "Limit reached", limited: true, canRetry: false });
  assert.equal(toChatProblem(503, "ASSISTANT_NOT_CONFIGURED", "").canRetry, false);
  assert.equal(toChatProblem(400, "BAD_REQUEST", "").canRetry, false);
  for (const [status, code] of [
    [429, "ASSISTANT_BUSY"],
    [502, "ASSISTANT_FAILED"],
    [504, "ASSISTANT_TIMEOUT"],
    [0, "NETWORK_ERROR"],
  ]) {
    const problem = toChatProblem(status, code, "Failed");
    assert.equal(problem.canRetry, true);
    assert.equal(problem.limited, false);
  }
});
