"use client";

import { create } from "zustand";
import type { Lang } from "@/lib/science/i18n";
import { uzForTurkish, uzReadable } from "@/lib/science/uz-speech";

export type TeacherWho = "nilufar" | "aziz";
/** Which voice reads the text: a native one, a Turkish stand-in for Uzbek, or captions only. */
export type VoiceKind = "native" | "turkish" | "none";

interface TeacherState {
  who: TeacherWho;
  speaking: boolean;
  pointing: boolean;
  muted: boolean;
  caption: string;
  voice: VoiceKind | null;
  setWho: (who: TeacherWho) => void;
  setMuted: (muted: boolean) => void;
  setPointing: (pointing: boolean) => void;
  /** Speaks (or shows for a readable time) and resolves true when finished, false when interrupted. */
  say: (text: string, lang: Lang) => Promise<boolean>;
  stop: () => void;
}

const FEMALE = /female|madina|yelda|milena|samantha|zira|katya|svetlana|emel|filiz|karen|victoria|ayşe/i;
const MALE = /\bmale|sardor|cem|yuri|daniel|david|alex|ahmet|tolga|dmitry|pavel|guy/i;

function pickVoice(lang: Lang, who: TeacherWho): { voice: SpeechSynthesisVoice | null; kind: VoiceKind } {
  if (typeof speechSynthesis === "undefined") return { voice: null, kind: "none" };
  const voices = speechSynthesis.getVoices();
  const want = who === "nilufar" ? FEMALE : MALE;
  const find = (code: string) => {
    const list = voices.filter((v) => v.lang.toLowerCase().startsWith(code));
    return list.find((v) => want.test(v.name)) ?? list[0] ?? null;
  };
  const native = find(lang);
  if (native) return { voice: native, kind: "native" };
  const turkish = lang === "uz" ? find("tr") : null;
  return turkish ? { voice: turkish, kind: "turkish" } : { voice: null, kind: "none" };
}

let run = 0;
let cancelCurrent: (() => void) | null = null;

export const useTeacher = create<TeacherState>((set, get) => ({
  who: "nilufar",
  speaking: false,
  pointing: false,
  muted: false,
  caption: "",
  voice: null,
  setWho: (who) => set({ who }),
  setPointing: (pointing) => set({ pointing }),
  setMuted: (muted) => {
    set({ muted });
    if (muted && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  },
  stop: () => {
    run++;
    cancelCurrent?.();
    cancelCurrent = null;
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    set({ speaking: false, pointing: false });
  },
  say: async (text, lang) => {
    get().stop();
    const id = ++run;
    const { voice, kind } = pickVoice(lang, get().who);
    set({ caption: text, speaking: true, voice: kind });
    // long utterances are cut off by some engines, so speak sentence by sentence
    const parts = text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?](?=\S)[^\s]*|$)/g)?.map((x) => x.trim()).filter(Boolean) ?? [text];
    const silent = (part: string) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, Math.max(1400, part.length * 62));
        cancelCurrent = () => (clearTimeout(timer), resolve());
      });
    for (const part of parts) {
      if (id !== run) return false;
      if (!voice || get().muted) {
        await silent(part);
        continue;
      }
      const spoken = await new Promise<boolean>((resolve) => {
        const u = new SpeechSynthesisUtterance(lang === "uz" ? (kind === "turkish" ? uzForTurkish(part) : uzReadable(part)) : part);
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = kind === "turkish" ? 0.9 : 0.97;
        let started = false;
        // some browsers list voices that never start; fall back to captions
        const watchdog = setTimeout(() => {
          if (!started) {
            speechSynthesis.cancel();
            resolve(false);
          }
        }, 2500);
        const finish = (ok: boolean) => () => (clearTimeout(watchdog), resolve(ok));
        u.onstart = () => void (started = true);
        u.onend = () => finish(started || id !== run)(); // an end without a start means nothing was read aloud
        u.onerror = () => finish(started || get().muted || id !== run)();
        cancelCurrent = finish(true);
        speechSynthesis.speak(u);
      });
      if (!spoken && id === run) {
        set({ voice: "none" });
        await silent(part);
      }
    }
    if (id !== run) return false;
    set({ speaking: false, pointing: false });
    return true;
  },
}));

if (typeof speechSynthesis !== "undefined") speechSynthesis.getVoices(); // starts the asynchronous voice list
