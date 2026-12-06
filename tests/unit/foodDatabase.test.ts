import { describe, expect, it } from "vitest";
import { foodDatabase, searchFood } from "../../src/app/data/foodDatabase";

describe("searchFood", () => {
  it("returns all foods for an empty query", () => {
    expect(searchFood("")).toEqual(foodDatabase);
  });

  it("matches partial names without regard to case", () => {
    expect(searchFood("cHiCk")).toEqual([
      expect.objectContaining({ name: "Chicken Breast" }),
    ]);
  });

  it("returns no results when no food matches", () => {
    expect(searchFood("unlisted food")).toEqual([]);
  });
});
