import { describe, expect, it } from "vitest";
import { EQUIPMENT, SETUPS, shelf } from "@/lib/science/equipment";
import { LAB_CARDS } from "@/lib/science/sims";

describe("lab equipment", () => {
  it("has a setup for every experiment, made of known items", () => {
    for (const card of LAB_CARDS) {
      expect(SETUPS[card.id], card.id).toBeDefined();
      for (const key of SETUPS[card.id]) expect(EQUIPMENT[key], `${card.id}: ${key}`).toBeDefined();
    }
  });
  it("offers everything needed plus three extras", () => {
    for (const card of LAB_CARDS) {
      const items = shelf(card.id);
      expect(items).toEqual(expect.arrayContaining(SETUPS[card.id]));
      expect(new Set(items).size).toBe(SETUPS[card.id].length + 3);
    }
  });
});
