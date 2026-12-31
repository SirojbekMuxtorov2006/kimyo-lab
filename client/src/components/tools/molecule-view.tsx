/** Flat drawings of a product: bonded atoms for molecules, an ion lattice for ionic compounds. */
type Atom = [string, number, number];
type Bond = [number, number, number];

const SHAPES: Record<string, { atoms: Atom[]; bonds: Bond[] }> = {
  "H₂O": { atoms: [["O", 150, 60], ["H", 80, 120], ["H", 220, 120]], bonds: [[0, 1, 1], [0, 2, 1]] },
  HCl: { atoms: [["H", 100, 90], ["Cl", 200, 90]], bonds: [[0, 1, 1]] },
  "NH₃": { atoms: [["N", 150, 65], ["H", 75, 120], ["H", 150, 145], ["H", 225, 120]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  "CO₂": { atoms: [["C", 150, 90], ["O", 70, 90], ["O", 230, 90]], bonds: [[0, 1, 2], [0, 2, 2]] },
  "SO₂": { atoms: [["S", 150, 65], ["O", 80, 120], ["O", 220, 120]], bonds: [[0, 1, 2], [0, 2, 2]] },
  "H₂S": { atoms: [["S", 150, 60], ["H", 90, 130], ["H", 210, 130]], bonds: [[0, 1, 1], [0, 2, 1]] },
  "H₂": { atoms: [["H", 110, 90], ["H", 190, 90]], bonds: [[0, 1, 1]] },
  "CH₃Cl": { atoms: [["C", 150, 90], ["Cl", 230, 90], ["H", 70, 90], ["H", 150, 25], ["H", 150, 155]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  "H₂CO₃": { atoms: [["C", 150, 80], ["O", 150, 20], ["O", 90, 120], ["O", 210, 120], ["H", 40, 90], ["H", 260, 90]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [3, 5, 1]] },
};

const COLORS: Record<string, string> = { O: "#e5484d", H: "#f1f5f9", C: "#475569", N: "#3b82f6", S: "#eab308", Cl: "#22c55e" };

export const hasDrawing = (formula: string) => formula in SHAPES;

export function MoleculeView({ formula, ions }: { formula: string; ions?: [string, string] }) {
  if (ions) {
    return (
      <svg viewBox="0 0 300 180" className="mx-auto h-44 w-full max-w-sm" role="img" aria-label={`${formula}: ${ions[0]} va ${ions[1]} ionlari panjarasi`}>
        {[0, 1, 2].flatMap((row) =>
          [0, 1, 2, 3].map((col) => {
            const positive = (row + col) % 2 === 0;
            return (
              <g key={`${row}-${col}`} transform={`translate(${60 + col * 60} ${32 + row * 58})`}>
                <circle r={positive ? 21 : 27} fill={positive ? "#a78bfa" : "#34d399"} stroke="#334155" />
                <text textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="700" fill="#0f172a">{ions[positive ? 0 : 1]}</text>
              </g>
            );
          })
        )}
      </svg>
    );
  }
  const shape = SHAPES[formula];
  if (!shape) return <p className="py-10 text-center font-mono text-4xl font-black text-foreground">{formula}</p>;
  return (
    <svg viewBox="0 0 300 180" className="mx-auto h-44 w-full max-w-sm" role="img" aria-label={formula}>
      {shape.bonds.map(([a, b, order]) => {
        const [, x1, y1] = shape.atoms[a];
        const [, x2, y2] = shape.atoms[b];
        const length = Math.hypot(x2 - x1, y2 - y1);
        const [dx, dy] = [((y1 - y2) / length) * 5, ((x2 - x1) / length) * 5];
        return (order === 2 ? [-1, 1] : [0]).map((side) => (
          <line key={`${a}-${b}-${side}`} x1={x1 + dx * side} y1={y1 + dy * side} x2={x2 + dx * side} y2={y2 + dy * side} stroke="#94a3b8" strokeWidth="5" />
        ));
      })}
      {shape.atoms.map(([element, x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={element === "H" ? 20 : 26} fill={COLORS[element]} stroke="#334155" strokeWidth="1.5" />
          <text textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="800" fill={element === "H" || element === "S" || element === "Cl" ? "#0f172a" : "#fff"}>{element}</text>
        </g>
      ))}
    </svg>
  );
}
