import { cn } from "@/lib/utils";
import type { TeacherWho } from "./store";

const SKIN = "#f2c9a5";
const HAIR = "#2b1a12";

/** A flat portrait of the teacher; the mouth moves only while the lesson is being read. */
export function TeacherAvatar({ who, speaking, className }: { who: TeacherWho; speaking: boolean; className?: string }) {
  const woman = who === "nilufar";
  return (
    <svg viewBox="0 0 64 64" className={cn("rounded-full border-2", speaking ? "border-lime-300" : "border-white/20", className)} aria-hidden="true">
      <rect width="64" height="64" fill="#2f5120" />
      {woman ? <path d="M15 30C13 12 23 7 32 7s19 5 17 23c0 9 3 13 1 20H14c-2-7 1-11 1-20Z" fill={HAIR} /> : null}
      <path d="M8 64c1-12 9-16 24-16s23 4 24 16Z" fill="#f8fafc" />
      <path d="M25 48l7 9 7-9-2-3H27Z" fill={woman ? "#84cc16" : "#bfdbfe"} />
      {woman ? null : <path d="M32 53l3 4-2 7h-2l-2-7Z" fill="#1e3a8a" />}
      <path d="M27 38h10v9c-3 4-7 4-10 0Z" fill="#dfae86" />
      <ellipse cx="32" cy="28" rx="12" ry="14.5" fill={SKIN} />
      {woman ? (
        <path d="M19 27c1-12 8-14 13-14s12 2 13 14c-5-3-8-6-9-9-3 5-10 8-17 9Z" fill={HAIR} />
      ) : (
        <path d="M19 27c-3-14 5-19 13-19s16 5 13 19c-1-5-3-8-5-9-5 2-12 2-16 0-2 1-4 4-5 9Z" fill={HAIR} />
      )}
      <path d="M24 25.5q2.500-1.500 5 0M35 25.500q2.500-1.500 5 0" stroke={HAIR} strokeWidth="1.300" fill="none" strokeLinecap="round" />
      <circle cx="26.700" cy="29" r="1.600" fill={HAIR} />
      <circle cx="37.300" cy="29" r="1.600" fill={HAIR} />
      {woman ? null : <path d="M22.500 26.500h8v5h-8zM33.500 26.500h8v5h-8zM30.500 28.500h3" stroke="#475569" strokeWidth="1" fill="none" />}
      <path d="M32 30v3.500h-1.500" stroke="#c98f66" strokeWidth="1" fill="none" strokeLinecap="round" />
      {speaking ? <ellipse className="teacher-mouth" cx="32" cy="37.300" rx="3.200" ry="2.200" fill="#8f2f2f" /> : <path d="M28 36.500q4 3 8 0" stroke="#a8483f" strokeWidth="1.500" fill="none" strokeLinecap="round" />}
    </svg>
  );
}
