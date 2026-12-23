import assert from "node:assert/strict";
import { test } from "node:test";
import { loadFixtures } from "@/data/fixtures";
import { withSimulatedAutopay } from "@/data/simulation";
import { detectPriceHikes, issueItems, potentialSavings, unusedTotal, yearlyTotal } from "@/lib/payments/analysis";
import { detectCommitments } from "@/lib/payments/engine";
import type { Dataset, StatementRow } from "@/lib/payments/types";

const dataset = loadFixtures();
const commitments = detectCommitments(dataset);
const find = (merchant: string) => {
  const item = commitments.find((entry) => entry.merchant === merchant);
  assert.ok(item, `${merchant} should be detected`);
  return item;
};

function row(txnId: string, date: string, narration: string, debit: number): StatementRow {
  return {
    txnId, date, narration, debit,
    persona: "test", accountId: "ACC-1", accountType: "credit_card",
    reference: txnId, channel: "CARD", txnKind: "debit_purchase"
  };
}

test("the demo year is 14 commitments worth ₹1,99,138, with ₹27,936 unused", () => {
  assert.equal(commitments.length, 14);
  assert.equal(yearlyTotal(commitments), 199138);
  assert.equal(unusedTotal(commitments), 27936);
});

test("exactly six payments are raised for review", () => {
  const names = issueItems(commitments).map((item) => item.merchant).sort();
  assert.deepEqual(names, ["Canva", "Caller tune", "FitApp", "FitLine Gym", "Spotify", "YouTube"].sort());
});

test("a price step with no notice is a silent rise", () => {
  const spotify = find("Spotify");
  assert.ok(spotify.signals.includes("silent_hike"));
  assert.deepEqual([spotify.previousAmount, spotify.amount], [119, 139]);
  assert.equal(detectPriceHikes(commitments)[0].annualExtra, 240);
});

test("a ₹1 card hold is kept as evidence and never becomes the price", () => {
  const youtube = find("YouTube");
  assert.ok(youtube.signals.includes("trial_converted"));
  assert.equal(youtube.amount, 149);
  assert.ok(youtube.evidenceRows.every((entry) => entry.amount !== 1));
});

test("one-off spends are not commitments", () => {
  assert.ok(!commitments.some((item) => ["Swiggy", "Rahul Demo"].includes(item.merchant)));
});

test("the home loan has no cancel control and is never counted as a saving", () => {
  const loan = find("Home loan");
  assert.equal(loan.canCancel, false);
  assert.equal(loan.cancelMode, "block");
  const everything = potentialSavings(commitments, commitments.map((item) => item.id));
  assert.equal(everything.saved, unusedTotal(commitments));
});

test("uneven dates still group, but no next date is invented", () => {
  const society = find("Society");
  assert.equal(society.cadence, "irregular");
  assert.equal(society.nextCharge, undefined);
  assert.equal(society.dateConfidence, "unknown");
});

test("one brand billed through two descriptors stays two commitments", () => {
  const statement = ["2026-07-05", "2026-08-05", "2026-09-05"].flatMap((date, index) => [
    row(`A${index}`, date, "POS 4512 SPOTIFY STOCKHOLM", 119),
    row(`B${index}`, date, "PAYPAL *SPOTIFY", 119)
  ]);
  const small: Dataset = { ...dataset, statement, notifications: [], usage: [], mandates: [] };
  const found = detectCommitments(small);
  assert.equal(found.length, 2);
  assert.equal(new Set(found.map((item) => item.id)).size, 2);
});

test("simulating an autopay adds one detected row and leaves the source data alone", () => {
  const before = dataset.statement.length;
  const simulated = detectCommitments(withSimulatedAutopay(dataset));
  assert.equal(simulated.length, commitments.length + 1);
  assert.equal(yearlyTotal(simulated) - yearlyTotal(commitments), 299 * 12);
  assert.equal(dataset.statement.length, before);
});
