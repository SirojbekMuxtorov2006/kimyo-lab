import { expect, it } from "vitest";
import { uzForTurkish, uzNumber, uzReadable } from "../src/lib/science/uz-speech";

it("reads Uzbek numbers and units aloud", () => {
  expect(uzNumber(0)).toBe("nol");
  expect(uzNumber(25)).toBe("yigirma besh");
  expect(uzNumber(1905)).toBe("bir ming to‘qqiz yuz besh");
  expect(uzReadable("Tezlanish 5 m/s², kuch 10 N.")).toBe("Tezlanish besh metr taqsim sekund kvadrat, kuch o‘n nyuton.");
  expect(uzReadable("9,81")).toBe("to‘qqiz butun yuzdan sakson bir");
  expect(uzReadable("-3")).toBe("minus uch");
});

it("spells Uzbek for a Turkish voice", () => {
  expect(uzForTurkish("O‘qituvchi, g‘isht, qizil choy")).toMatch(/kituvçi, ğişt, k[iı]z[iı]l çoy/);
});
