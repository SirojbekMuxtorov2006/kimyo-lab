import { reactions } from "@/lib/lab/chemistry";
import type { ProblemBuildConfig } from "@/lib/lab/problems";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { FullPeriodicTableModalBody } from "./periodic-lab-panel";
import { ProblemTutor } from "./problem-tutor";

export type LabDialog = "solubility" | "reactions" | "guide" | "periodic" | "problems" | null;

const cations = ["H⁺", "Na⁺", "K⁺", "NH₄⁺", "Mg²⁺", "Ca²⁺", "Ba²⁺", "Zn²⁺", "Cu²⁺", "Fe²⁺", "Fe³⁺", "Pb²⁺", "Ag⁺"];
// One character per cation above: E — eriydi, K — kam eriydi, N — erimaydi, - — mavjud emas / parchalanadi.
const solubility: [string, string][] = [
  ["OH⁻", "-EEENKENNNNN-"],
  ["Cl⁻", "EEEEEEEEEEEKN"],
  ["I⁻", "EEEEEEEE-E-NN"],
  ["NO₃⁻", "EEEEEEEEEEEEE"],
  ["SO₄²⁻", "EEEEEKNEEEENK"],
  ["CO₃²⁻", "-EEENNNNNN-NN"],
];

const cellStyles: Record<string, string> = {
  E: "bg-blue-400/15 text-foreground",
  K: "bg-amber-400/15 text-amber-700 dark:text-amber-200",
  N: "bg-rose-400/15 text-rose-800 dark:text-rose-200",
  "-": "text-muted-foreground",
};

const guide = [
  ["Idish tanlang", "Chap paneldagi “Jihozlar” yoki pastdagi “Tezkor kirish”dan idishni stolga qo‘ying."],
  ["118 ta element yoki reaktiv qo‘shing", "“118 Element” bo‘limidan istalgan kimyoviy elementni (H dan Og gacha) yoki javondagi tayyor reaktivlarni tanlab idishga soling."],
  ["Sharoitni belgilang", "Kerak bo‘lsa “Qizdirish”ni yoqing. Harorat va pH “O‘lchashlar” bo‘limida ko‘rinadi."],
  ["Reaksiyani boshlang", "“Reaksiyani boshlash” tugmasini bosing va idishdagi cho‘kma, rang yoki gaz pufakchalarini kuzating."],
  ["Masala tuzing va yechishni o‘rganing", "“Masala” bo‘limida joriy tajriba yoki tanlangan element asosida masala tuzing hamda bosqichma-bosqich (“Berilgan → Formula → Mol → Javob”) yechishni mashq qiling."],
];

interface LabDialogsProps {
  open: LabDialog;
  onOpenChange: (dialog: LabDialog) => void;
  selectedElementSymbol: string;
  onSelectElementSymbol: (symbol: string) => void;
  contents: string[];
  busy: boolean;
  onAddElement: (symbol: string) => void;
  onBuildProblemFromElement: (symbol: string) => void;
  problemConfig: ProblemBuildConfig;
  onProblemConfigChange: (next: ProblemBuildConfig) => void;
  lastReactionId?: string | null;
  lastReactionEquation?: string | null;
}

export function LabDialogs({
  open,
  onOpenChange,
  selectedElementSymbol,
  onSelectElementSymbol,
  contents,
  busy,
  onAddElement,
  onBuildProblemFromElement,
  problemConfig,
  onProblemConfigChange,
  lastReactionId,
  lastReactionEquation,
}: LabDialogsProps) {
  return (
    <Dialog open={open !== null} onOpenChange={(value) => !value && onOpenChange(null)}>
      <DialogContent
        className={cn(
          "max-h-[88dvh] overflow-y-auto border-border bg-card text-foreground",
          open === "periodic" ? "sm:max-w-6xl" : open === "problems" ? "sm:max-w-4xl" : "sm:max-w-3xl"
        )}
      >
        {open === "periodic" ? (
          <>
            <DialogHeader>
              <DialogTitle>118 ta Kimyoviy Element — Interaktiv Laboratoriya Jadvali</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Istalgan elementni tanlab atom tuzilishini ko‘ring, stoldagi idishga qo‘shing yoki u asosida kimyoviy masala tuzing.
              </DialogDescription>
            </DialogHeader>
            <FullPeriodicTableModalBody
              selectedSymbol={selectedElementSymbol}
              onSelectSymbol={onSelectElementSymbol}
              contents={contents}
              busy={busy}
              onAddElement={(sym) => {
                onAddElement(sym);
              }}
              onBuildProblem={(sym) => {
                onBuildProblemFromElement(sym);
                onOpenChange("problems");
              }}
            />
          </>
        ) : null}

        {open === "problems" ? (
          <>
            <DialogHeader>
              <DialogTitle>Masala tuzish va bosqichma-bosqich ishlashni o‘rganish</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                118 ta element va laboratoriya reaksiyalari asosida masala tuzing, sonlarni o‘zgartiring va har bir bosqichni tekshirib o‘rganing.
              </DialogDescription>
            </DialogHeader>
            <ProblemTutor
              config={problemConfig}
              onConfigChange={onProblemConfigChange}
              lastReactionId={lastReactionId}
              lastReactionEquation={lastReactionEquation}
              selectedElementSymbol={selectedElementSymbol}
            />
          </>
        ) : null}

        {open === "solubility" ? (
          <>
            <DialogHeader>
              <DialogTitle>Eruvchanlik jadvali</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Tuz, kislota va asoslarning suvda eruvchanligi (20 °C).
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0.5 text-center text-[12.5px]">
                <caption className="sr-only">Suvda tuz, kislota va asoslarning 20 gradusdagi eruvchanlik jadvali</caption>
                <thead>
                  <tr>
                    <th scope="col" />
                    {cations.map((c) => (
                      <th key={c} scope="col" className="px-1.5 py-1 font-semibold text-muted-foreground">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {solubility.map(([anion, row]) => (
                    <tr key={anion}>
                      <th scope="row" className="px-2 py-1 text-left font-semibold text-muted-foreground">
                        {anion}
                      </th>
                      {[...row].map((value, i) => (
                        <td key={cations[i]} className={cn("rounded px-1.5 py-1.5 font-semibold", cellStyles[value])}>
                          {value === "-" ? "—" : value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[12.5px] text-muted-foreground">E — eriydi · K — kam eriydi · N — erimaydi · — mavjud emas yoki suvda parchalanadi</p>
          </>
        ) : null}

        {open === "reactions" ? (
          <>
            <DialogHeader>
              <DialogTitle>Reaksiyalar</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Asosiy bazadagi {reactions.length} ta reaksiya hamda 118 element bo‘yicha guruhiy reaksiyalar.
              </DialogDescription>
            </DialogHeader>
            <ul className="divide-y divide-border">
              {reactions.map((r) => (
                <li key={r.id} className="py-3">
                  <p className="font-mono text-[14px] text-foreground">{r.equation}</p>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">
                    <span className="text-foreground">{r.type}</span> · {r.observation}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {open === "guide" ? (
          <>
            <DialogHeader>
              <DialogTitle>Qo‘llanma</DialogTitle>
              <DialogDescription className="text-muted-foreground">Laboratoriyada tajriba va masala ishlash — besh qadam.</DialogDescription>
            </DialogHeader>
            <ol className="space-y-4">
              {guide.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-400/15 text-[13px] font-bold text-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[14.5px] font-semibold">{title}</p>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
