import { describe, expect, it } from "vitest";
import { type Part, solveCircuit } from "@/lib/science/circuit";

const part = (id: string, kind: Part["kind"], a: number, b: number, value = 0, closed?: boolean): Part => ({ id, kind, a, b, value, closed });

describe("solveCircuit", () => {
  it("follows Ohm's law with the battery's internal resistance", () => {
    const { readings, short } = solveCircuit([part("e", "battery", 0, 1, 9), part("r", "resistor", 1, 2, 8.5), part("w", "wire", 2, 0)]);
    expect(readings.r.current).toBeCloseTo(1, 2);
    expect(readings.r.voltage).toBeCloseTo(8.5, 1);
    expect(short).toBe(false);
  });
  it("splits current between parallel branches", () => {
    const { readings } = solveCircuit([part("e", "battery", 0, 1, 12), part("a", "resistor", 1, 0, 10), part("b", "resistor", 1, 0, 20)]);
    expect(readings.a.current / readings.b.current).toBeCloseTo(2, 5);
    expect(Math.abs(readings.e.current)).toBeCloseTo(readings.a.current + readings.b.current, 5);
  });
  it("passes no current through an open switch", () => {
    const { readings } = solveCircuit([part("e", "battery", 0, 1, 9), part("s", "switch", 1, 2, 0, false), part("l", "lamp", 2, 0, 10)]);
    expect(Math.abs(readings.l.current)).toBeLessThan(1e-6);
  });
  it("reads the voltage with a voltmeter without loading the circuit", () => {
    const { readings } = solveCircuit([part("e", "battery", 0, 1, 10), part("r", "resistor", 1, 0, 100), part("v", "voltmeter", 1, 0)]);
    expect(Math.abs(readings.v.voltage)).toBeCloseTo(10 * (100 / 100.5), 2);
  });
  it("flags a short circuit", () => {
    expect(solveCircuit([part("e", "battery", 0, 1, 9), part("w", "wire", 1, 0)]).short).toBe(true);
  });
});
