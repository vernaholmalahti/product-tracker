// Run: npm test – stage wording rules from docs/CONTENT_GUIDELINES.md.
/// <reference types="node" />
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { categoryLabel, sourceTypeLabel, stageExplanation, stageLabel } from "./stages.ts";

describe("stage labels", () => {
  test("plain-English label per stage", () => {
    assert.equal(stageLabel("POSITIVE_SAFETY_OPINION", { category: "NOVEL_FOOD", marketCode: "EU" }), "Positive safety opinion");
    assert.equal(stageLabel("ON_MARKET", { category: "NOVEL_FOOD", marketCode: "SG" }), "On the market");
  });

  test("US supplement ingredients: 'Allowed in supplements' instead of 'Authorised'", () => {
    assert.equal(stageLabel("AUTHORISED", { category: "SUPPLEMENT_INGREDIENT", marketCode: "US" }), "Allowed in supplements");
    assert.equal(stageLabel("AUTHORISED", { category: "SUPPLEMENT_INGREDIENT", marketCode: "EU" }), "Authorised");
    assert.equal(stageLabel("AUTHORISED", { category: "NOVEL_FOOD", marketCode: "US" }), "Authorised");
  });

  test("EU safety opinion gets the 'not yet permission to sell' note; others none", () => {
    assert.match(stageExplanation("POSITIVE_SAFETY_OPINION", "EU") ?? "", /not yet permission to sell/);
    assert.equal(stageExplanation("POSITIVE_SAFETY_OPINION", "UK"), null);
    assert.equal(stageExplanation("AUTHORISED", "EU"), null);
  });

  test("category and source labels", () => {
    assert.equal(categoryLabel("NOVEL_FOOD"), "Novel food");
    assert.equal(categoryLabel("SUPPLEMENT_INGREDIENT"), "Supplement ingredient");
    assert.equal(sourceTypeLabel("NEWS"), "News report");
  });
});
