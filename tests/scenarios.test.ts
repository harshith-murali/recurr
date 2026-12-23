import assert from "node:assert/strict";
import { test } from "node:test";
import { loadFixtures } from "@/data/fixtures";
import { detectCommitments } from "@/lib/payments/engine";
import { ChallengeInputError, runOfflineChallenge } from "@/lib/scenarios/challenge";

const dataset = loadFixtures();
const commitments = detectCommitments(dataset);
const pick = (merchant: string) => commitments.find((item) => item.merchant === merchant)!;

test("a matching notice clears the silent-rise finding", () => {
  const { after } = runOfflineChallenge(dataset, pick("Spotify"), "matching_notice");
  assert.equal(after.length, 1);
  assert.ok(!after[0].signals.includes("silent_hike"));
});

test("an old notice for the earlier price does not clear it", () => {
  const { after } = runOfflineChallenge(dataset, pick("Spotify"), "old_notice");
  assert.ok(after[0].signals.includes("silent_hike"));
});

test("recent use clears the unused finding", () => {
  const { before, after } = runOfflineChallenge(dataset, pick("FitLine Gym"), "recent_usage");
  assert.ok(before.signals.includes("zombie"));
  assert.ok(!after[0].signals.includes("zombie"));
});

test("a changing bank reference does not split a payment", () => {
  const { after } = runOfflineChallenge(dataset, pick("Spotify"), "descriptor_change");
  assert.equal(after.length, 1);
  assert.equal(after[0].debitCount, pick("Spotify").debitCount);
});

test("a notice scenario is refused where no price rose", () => {
  assert.throws(() => runOfflineChallenge(dataset, pick("Netflix"), "matching_notice"), ChallengeInputError);
});
