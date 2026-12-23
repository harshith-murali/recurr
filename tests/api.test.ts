import assert from "node:assert/strict";
import { test } from "node:test";
import { POST as challenge } from "@/app/api/challenge/route";
import { POST as simulate } from "@/app/api/simulate/route";

delete process.env.NEO4J_URI;

const post = (body: string) =>
  challenge(new Request("http://localhost/api/challenge", { method: "POST", body }));

test("challenge rejects malformed and unsupported input", async () => {
  assert.equal((await post("not json")).status, 400);
  assert.equal((await post(JSON.stringify({ commitmentId: "x", action: "drop_graph" }))).status, 400);
  assert.equal((await post(JSON.stringify({ commitmentId: "", action: "old_notice" }))).status, 400);
});

test("both routes answer 503 when Neo4j is not configured", async () => {
  assert.equal((await post(JSON.stringify({ commitmentId: "x", action: "old_notice" }))).status, 503);
  assert.equal((await simulate()).status, 503);
});
