"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { asLang, q, same } from "@/lib/science/i18n";
import { circuit, incline, lens, pendulumPeriod } from "@/lib/science/physics";
import type { Experiment } from "./lab-shell";
import { drawCircuit, drawIncline, drawLens, drawPendulum, LENS_BOX } from "./flat/classic";
import { FlatBoard } from "./flat/flat-stage";
import { Choice, primaryButton, Readouts, Slider } from "./ui";

/* ── Pendulum ── */

const Pendulum: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [length, setLength] = React.useState(2);
  const [amplitude, setAmplitude] = React.useState(20);
  const [running, setRunning] = React.useState(true);
  const [rows, setRows] = React.useState<{ l: number; a: number; t: number }[]>([]);
  const period = pendulumPeriod(length, amplitude);
  const w = {
    len: { uz: "Ip uzunligi", ru: "Длина нити", en: "String length" },
    amp: { uz: "Boshlang‘ich burchak", ru: "Начальный угол", en: "Release angle" },
    per: { uz: "Davr (T)", ru: "Период (T)", en: "Period (T)" },
    freq: { uz: "Chastota", ru: "Частота", en: "Frequency" },
    stop: { uz: "To‘xtatish", ru: "Стоп", en: "Pause" },
    start: { uz: "Davom ettirish", ru: "Продолжить", en: "Resume" },
    log: { uz: "Jadvalga yozish", ru: "Записать", en: "Record" },
  };
  return children(
    <FlatBoard formula="T = 2π√(L / g)" label={`${w.len[lang]}: ${length} m, ${w.per[lang]}: ${period.toFixed(2)} s`} draw={drawPendulum} params={{ length, amplitude, running }} animated={running} />,
    <>
      <Slider label={w.len[lang]} value={length} min={0.5} max={3} step={0.1} unit=" m" onChange={setLength} />
      <Slider label={w.amp[lang]} value={amplitude} min={5} max={80} step={5} unit="°" onChange={setAmplitude} />
      <Readouts items={[[w.per[lang], `${period.toFixed(2)} s`], [w.freq[lang], `${(1 / period).toFixed(2)} Hz`]]} />
      <div className="flex gap-2">
        <button type="button" className={primaryButton} onClick={() => setRunning((r) => !r)}>
          {running ? w.stop[lang] : w.start[lang]}
        </button>
        <button type="button" className={primaryButton} onClick={() => setRows((r) => [{ l: length, a: amplitude, t: period }, ...r].slice(0, 6))}>
          {w.log[lang]}
        </button>
      </div>
      {rows.length ? (
        <table className="w-full text-left font-mono text-[12.5px]">
          <thead className="text-slate-400">
            <tr>
              <th>L, m</th>
              <th>θ</th>
              <th>T, s</th>
              <th>T²</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.l}</td>
                <td>{r.a}°</td>
                <td>{r.t.toFixed(2)}</td>
                <td>{(r.t * r.t).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
};

/* ── Inclined plane ── */

const TRACK = 4;

const Incline: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [angle, setAngle] = React.useState(30);
  const [mu, setMu] = React.useState(0.2);
  const [run, setRun] = React.useState(0);
  const result = incline(angle, mu, TRACK - 0.5);
  const reset = (set: (v: number) => void) => (v: number) => {
    set(v);
    setRun(0);
  };
  const w = {
    angle: { uz: "Qiyalik burchagi", ru: "Угол наклона", en: "Slope angle" },
    mu: { uz: "Ishqalanish koeffitsiyenti μ", ru: "Коэффициент трения μ", en: "Friction coefficient μ" },
    a: { uz: "Tezlanish", ru: "Ускорение", en: "Acceleration" },
    t: { uz: "Tushish vaqti", ru: "Время спуска", en: "Slide time" },
    v: { uz: "Oxirgi tezlik", ru: "Конечная скорость", en: "Final speed" },
    s: { uz: "Yo‘l", ru: "Путь", en: "Distance" },
    go: { uz: "Qo‘yib yuborish", ru: "Отпустить", en: "Release" },
    rest: { uz: "Jism qimirlamaydi: ishqalanish yetarli (tg α ≤ μ).", ru: "Брусок не движется: трения достаточно (tg α ≤ μ).", en: "The block stays put: friction is enough (tan α ≤ μ)." },
  };
  return children(
    <FlatBoard formula="a = g(sin α − μ cos α)" label={`${w.angle[lang]}: ${angle}°, μ = ${mu}, ${w.a[lang]}: ${result.acceleration.toFixed(2)} m/s²`} draw={drawIncline} params={{ angle, mu, run, acceleration: result.acceleration, time: result.time ?? 0, track: TRACK }} animated={run > 0} />,
    <>
      <Slider label={w.angle[lang]} value={angle} min={5} max={60} unit="°" onChange={reset(setAngle)} />
      <Slider label={w.mu[lang]} value={mu} min={0} max={1} step={0.05} onChange={reset(setMu)} />
      <Readouts
        items={[
          [w.a[lang], `${result.acceleration.toFixed(2)} m/s²`],
          [w.t[lang], result.time ? `${result.time.toFixed(2)} s` : "—"],
          [w.v[lang], `${result.speed.toFixed(2)} m/s`],
          [w.s[lang], `${TRACK - 0.5} m`],
        ]}
      />
      {!result.slides ? <p className="text-[12.5px] text-amber-300" role="status">{w.rest[lang]}</p> : null}
      <button type="button" className={primaryButton} disabled={!result.slides} onClick={() => setRun((r) => r + 1)}>
        {w.go[lang]}
      </button>
    </>
  );
};

/* ── Circuit ── */

const Circuit: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [voltage, setVoltage] = React.useState(12);
  const [r1, setR1] = React.useState(4);
  const [r2, setR2] = React.useState(8);
  const [mode, setMode] = React.useState<"series" | "parallel">("series");
  const c = circuit(voltage, r1, r2, mode);
  const w = {
    mode: { uz: "Ulanish turi", ru: "Тип соединения", en: "Connection" },
    series: { uz: "Ketma-ket", ru: "Последовательное", en: "Series" },
    parallel: { uz: "Parallel", ru: "Параллельное", en: "Parallel" },
    u: { uz: "Manba kuchlanishi", ru: "Напряжение источника", en: "Source voltage" },
    total: { uz: "Umumiy qarshilik", ru: "Общее сопротивление", en: "Total resistance" },
    i: { uz: "Umumiy tok", ru: "Общий ток", en: "Total current" },
  };
  return children(
    <FlatBoard formula="I = U / R" label={`${w[mode][lang]}: U = ${voltage} V, I = ${c.current.toFixed(2)} A`} draw={drawCircuit} params={{ voltage, parallel: mode === "parallel", current: c.current, i1: c.i1, i2: c.i2, p1: c.p1, p2: c.p2, u1: c.u1, u2: c.u2 }} />,
    <>
      <Choice label={w.mode[lang]} value={mode} onChange={setMode} options={[{ value: "series", label: w.series[lang] }, { value: "parallel", label: w.parallel[lang] }]} />
      <Slider label={w.u[lang]} value={voltage} min={1} max={24} unit=" V" onChange={setVoltage} />
      <Slider label="R1" value={r1} min={1} max={20} unit=" Ω" onChange={setR1} />
      <Slider label="R2" value={r2} min={1} max={20} unit=" Ω" onChange={setR2} />
      <Readouts
        items={[
          [w.total[lang], `${c.total.toFixed(2)} Ω`],
          [w.i[lang], `${c.current.toFixed(2)} A`],
          ["I1 / I2", `${c.i1.toFixed(2)} / ${c.i2.toFixed(2)} A`],
          ["U1 / U2", `${c.u1.toFixed(1)} / ${c.u2.toFixed(1)} V`],
          ["P1 / P2", `${c.p1.toFixed(1)} / ${c.p2.toFixed(1)} W`],
          ["P", `${c.power.toFixed(1)} W`],
        ]}
      />
    </>
  );
};

/* ── Converging lens ── */

const SCALE = 0.09; // scene units per centimetre

const Lens: Experiment["View"] = ({ children }) => {
  const lang = asLang(useLocale());
  const [f, setF] = React.useState(12);
  const [d, setD] = React.useState(30);
  const result = lens(f, d);
  const objectH = 0.8;
  const offScreen = Math.abs(result.image * SCALE) > 6 || Math.abs(objectH * result.magnification) > 2.5;
  const w = {
    f: { uz: "Fokus masofasi F", ru: "Фокусное расстояние F", en: "Focal length F" },
    d: { uz: "Jism masofasi d", ru: "Расстояние до предмета d", en: "Object distance d" },
    image: { uz: "Tasvir masofasi", ru: "Расстояние до изображения", en: "Image distance" },
    m: { uz: "Kattalashtirish", ru: "Увеличение", en: "Magnification" },
    real: { uz: "Haqiqiy, to‘nkarilgan", ru: "Действительное, перевёрнутое", en: "Real, inverted" },
    virtual: { uz: "Mavhum, to‘g‘ri", ru: "Мнимое, прямое", en: "Virtual, upright" },
    none: { uz: "Tasvir hosil bo‘lmaydi (d = F)", ru: "Изображения нет (d = F)", en: "No image (d = F)" },
    type: { uz: "Tasvir turi", ru: "Вид изображения", en: "Image type" },
    off: { uz: "Tasvir sahnadan tashqarida: chizmada qisqartirilgan.", ru: "Изображение за пределами сцены: на схеме обрезано.", en: "The image is off stage and clipped in the drawing." },
  };
  return children(
    <FlatBoard formula="1/F = 1/d + 1/d′" label={`F = ${f} cm, d = ${d} cm. ${w[result.kind][lang]}`} draw={drawLens} params={{ f, d }} box={LENS_BOX} animated={false} />,
    <>
      <Slider label={w.f[lang]} value={f} min={6} max={25} unit=" cm" onChange={setF} />
      <Slider label={w.d[lang]} value={d} min={3} max={60} unit=" cm" onChange={setD} />
      <Readouts
        items={[
          [w.image[lang], result.kind === "none" ? "∞" : `${result.image.toFixed(1)} cm`],
          [w.m[lang], result.kind === "none" ? "—" : `${Math.abs(result.magnification).toFixed(2)}×`],
          [w.type[lang], w[result.kind][lang]],
        ]}
      />
      {result.kind !== "none" && offScreen ? <p className="text-[12px] text-amber-300">{w.off[lang]}</p> : null}
    </>
  );
};

export const PHYSICS: Experiment[] = [
  {
    id: "pendulum",
    title: { uz: "Mayatnik", ru: "Маятник", en: "Pendulum" },
    goal: { uz: "Davr nimaga bog‘liq? Uzunlik va burchakni o‘zgartirib, jadvalga yozing.", ru: "От чего зависит период? Меняйте длину и угол и записывайте.", en: "What sets the period? Change length and angle and record it." },
    View: Pendulum,
    questions: [
      q({ uz: "Ip 4 marta uzaytirilsa, davr qanday o‘zgaradi?", ru: "Нить удлинили в 4 раза. Как изменится период?", en: "The string becomes 4× longer. What happens to the period?" },
        [{ uz: "4 marta ortadi", ru: "Увеличится в 4 раза", en: "Grows 4×" }, { uz: "2 marta ortadi", ru: "Увеличится в 2 раза", en: "Grows 2×" }, { uz: "O‘zgarmaydi", ru: "Не изменится", en: "Stays the same" }], 1,
        { uz: "T = 2π√(L/g): davr uzunlikning ildiziga proporsional, √4 = 2.", ru: "T = 2π√(L/g): период пропорционален корню из длины, √4 = 2.", en: "T = 2π√(L/g): the period follows the square root of length, √4 = 2." }),
      q({ uz: "Shar massasi oshirilsa, davr…", ru: "Если увеличить массу груза, период…", en: "If the bob gets heavier, the period…" },
        [{ uz: "ortadi", ru: "увеличится", en: "increases" }, { uz: "kamayadi", ru: "уменьшится", en: "decreases" }, { uz: "o‘zgarmaydi", ru: "не изменится", en: "does not change" }], 2,
        { uz: "Formulada massa yo‘q: og‘irroq sharga kuch ham, inersiya ham bir xil marta katta.", ru: "Массы нет в формуле: и сила, и инерция растут одинаково.", en: "Mass is not in the formula: force and inertia grow together." }),
      q({ uz: "Oyda (g ≈ 1,6 m/s²) shu mayatnik…", ru: "На Луне (g ≈ 1,6 м/с²) этот маятник…", en: "On the Moon (g ≈ 1.6 m/s²) this pendulum…" },
        [{ uz: "sekinroq tebranadi", ru: "качается медленнее", en: "swings more slowly" }, { uz: "tezroq tebranadi", ru: "качается быстрее", en: "swings faster" }, { uz: "bir xil tebranadi", ru: "качается так же", en: "swings the same" }], 0,
        { uz: "g kichik bo‘lsa, T = 2π√(L/g) kattalashadi.", ru: "При меньшем g период T = 2π√(L/g) больше.", en: "Smaller g makes T = 2π√(L/g) larger." }),
    ],
  },
  {
    id: "incline",
    title: { uz: "Qiya tekislik", ru: "Наклонная плоскость", en: "Inclined plane" },
    goal: { uz: "Qaysi burchakda jism sirpana boshlaydi? Sinab ko‘ring.", ru: "При каком угле брусок начнёт скользить? Проверьте.", en: "At what angle does the block start to slide? Try it." },
    View: Incline,
    questions: [
      q({ uz: "Ishqalanish yo‘q bo‘lsa, tezlanish nimaga teng?", ru: "Чему равно ускорение без трения?", en: "Without friction, what is the acceleration?" },
        [same("g·sin α"), same("g·cos α"), same("g·tg α")], 0,
        { uz: "Og‘irlik kuchining tekislik bo‘ylab tashkil etuvchisi mg·sin α.", ru: "Составляющая силы тяжести вдоль плоскости равна mg·sin α.", en: "The component of gravity along the slope is mg·sin α." }),
      q({ uz: "Jism qachon sirpanadi?", ru: "Когда брусок скользит?", en: "When does the block slide?" },
        [same("tg α > μ"), same("tg α < μ"), same("sin α > 1")], 0,
        { uz: "mg·sin α > μ·mg·cos α, ya’ni tg α > μ.", ru: "mg·sin α > μ·mg·cos α, то есть tg α > μ.", en: "mg·sin α > μ·mg·cos α, that is tan α > μ." }),
      q({ uz: "Ikki marta og‘ir jism xuddi shu tekislikda qanday tushadi?", ru: "Как скользит брусок вдвое тяжелее?", en: "How does a block twice as heavy slide?" },
        [{ uz: "Tezroq", ru: "Быстрее", en: "Faster" }, { uz: "Sekinroq", ru: "Медленнее", en: "Slower" }, { uz: "Bir xil", ru: "Так же", en: "The same" }], 2,
        { uz: "Massa tenglamadan qisqarib ketadi: a = g(sin α − μ cos α).", ru: "Масса сокращается: a = g(sin α − μ cos α).", en: "Mass cancels out: a = g(sin α − μ cos α)." }),
    ],
  },
  {
    id: "circuit",
    title: { uz: "Elektr zanjiri", ru: "Электрическая цепь", en: "Electric circuit" },
    goal: { uz: "Lampalarni ketma-ket va parallel ulab, tok va yorug‘likni solishtiring.", ru: "Соедините лампы последовательно и параллельно и сравните.", en: "Wire the lamps in series and in parallel and compare." },
    View: Circuit,
    questions: [
      q({ uz: "Ketma-ket ulanishda qaysi kattalik ikkala lampada bir xil?", ru: "Что одинаково у обеих ламп при последовательном соединении?", en: "In series, what is the same for both lamps?" },
        [{ uz: "Tok kuchi", ru: "Сила тока", en: "Current" }, { uz: "Kuchlanish", ru: "Напряжение", en: "Voltage" }, { uz: "Quvvat", ru: "Мощность", en: "Power" }], 0,
        { uz: "Zaryad uchun yo‘l bitta, shuning uchun tok hamma joyda bir xil.", ru: "Путь для зарядов один, поэтому ток везде одинаков.", en: "There is only one path, so the current is the same everywhere." }),
      q({ uz: "12 V manbaga 3 Ω va 6 Ω parallel ulangan. Umumiy tok?", ru: "3 Ω и 6 Ω параллельно к 12 В. Общий ток?", en: "3 Ω and 6 Ω in parallel on 12 V. Total current?" },
        [same("1.33 A"), same("6 A"), same("2 A")], 1,
        { uz: "R = 3·6/(3+6) = 2 Ω, I = 12/2 = 6 A.", ru: "R = 3·6/(3+6) = 2 Ω, I = 12/2 = 6 А.", en: "R = 3·6/(3+6) = 2 Ω, I = 12/2 = 6 A." }),
      q({ uz: "Parallel zanjirda bitta lampa kuysa, ikkinchisi…", ru: "Если в параллельной цепи перегорит одна лампа, другая…", en: "In parallel, if one lamp burns out, the other…" },
        [{ uz: "yonaveradi", ru: "продолжит гореть", en: "stays lit" }, { uz: "o‘chadi", ru: "погаснет", en: "goes out" }], 0,
        { uz: "Har bir tarmoq manbaga alohida ulangan.", ru: "Каждая ветвь подключена к источнику отдельно.", en: "Each branch connects to the source on its own." }),
    ],
  },
  {
    id: "lens",
    title: { uz: "Linza optikasi", ru: "Линзы", en: "Lens optics" },
    goal: { uz: "Jismni suring va tasvir qayerda, qanday hosil bo‘lishini kuzating.", ru: "Двигайте предмет и следите за изображением.", en: "Move the object and watch where the image forms." },
    View: Lens,
    questions: [
      q({ uz: "d = 2F bo‘lsa, tasvir qanday bo‘ladi?", ru: "Какое изображение при d = 2F?", en: "What is the image when d = 2F?" },
        [{ uz: "Jism bilan teng, haqiqiy", ru: "Равное предмету, действительное", en: "Same size, real" }, { uz: "Kattalashgan, mavhum", ru: "Увеличенное, мнимое", en: "Enlarged, virtual" }, { uz: "Hosil bo‘lmaydi", ru: "Не образуется", en: "No image" }], 0,
        { uz: "1/f = 1/d + 1/d' dan d' = 2F, kattalashtirish 1×.", ru: "Из 1/f = 1/d + 1/d' получаем d' = 2F, увеличение 1×.", en: "From 1/f = 1/d + 1/d', d' = 2F and magnification is 1×." }),
      q({ uz: "Lupa sifatida ishlatish uchun jism qayerda bo‘lishi kerak?", ru: "Где должен быть предмет, чтобы линза работала как лупа?", en: "Where must the object be for a magnifying glass?" },
        [{ uz: "F dan yaqin", ru: "Ближе F", en: "Closer than F" }, { uz: "2F dan uzoq", ru: "Дальше 2F", en: "Beyond 2F" }, { uz: "Aynan F da", ru: "Точно в F", en: "Exactly at F" }], 0,
        { uz: "d < F da mavhum, to‘g‘ri va kattalashgan tasvir hosil bo‘ladi.", ru: "При d < F изображение мнимое, прямое и увеличенное.", en: "For d < F the image is virtual, upright and enlarged." }),
      q({ uz: "F = 10 cm, d = 30 cm. Tasvir masofasi?", ru: "F = 10 см, d = 30 см. Где изображение?", en: "F = 10 cm, d = 30 cm. Image distance?" },
        [same("15 cm"), same("20 cm"), same("40 cm")], 0,
        { uz: "1/d' = 1/10 − 1/30 = 1/15.", ru: "1/d' = 1/10 − 1/30 = 1/15.", en: "1/d' = 1/10 − 1/30 = 1/15." }),
    ],
  },
];
