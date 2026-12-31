"use client";

import * as React from "react";
import { ARTICLES } from "@/lib/lab/handbook";
import { cn } from "@/lib/utils";

const TOPICS = ["Barchasi", ...new Set(ARTICLES.map((a) => a.topic))];

export function Handbook() {
  const [query, setQuery] = React.useState("");
  const [topic, setTopic] = React.useState("Barchasi");
  const needle = query.normalize("NFKC").trim().toLowerCase();
  const list = ARTICLES.filter(
    (a) => (topic === "Barchasi" || a.topic === topic) && (!needle || JSON.stringify(a).normalize("NFKC").toLowerCase().includes(needle))
  );

  return (
    <div className="space-y-4">
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Qoida yoki asbob bo‘yicha qidirish" aria-label="Qidirish" className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground" />
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={cn("rounded-full border px-3 py-1.5 text-sm font-bold", topic === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary")}>
            {t} <span className="opacity-70">{t === "Barchasi" ? ARTICLES.length : ARTICLES.filter((a) => a.topic === t).length}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? <p className="rounded-xl border border-border p-6 text-center text-muted-foreground">Hech narsa topilmadi.</p> : null}
      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((a) => (
          <details key={a.id} id={a.id} className="h-fit rounded-2xl border border-border bg-card p-4">
            <summary className="cursor-pointer font-bold text-foreground">{a.title} <span className="text-xs font-medium text-muted-foreground">· {a.topic}</span></summary>
            {a.rows ? (
              <dl className="mt-3 divide-y divide-border text-sm">
                {a.rows.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-1.5">
                    <dt className="font-bold text-foreground">{key}</dt>
                    <dd className="text-muted-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {a.text?.map((p) => <p key={p} className="mt-3 text-sm text-muted-foreground">{p}</p>)}
          </details>
        ))}
      </div>
    </div>
  );
}
