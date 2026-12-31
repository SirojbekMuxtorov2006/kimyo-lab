"use client";

import * as React from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useLocale } from "next-intl";
import { Input } from "@/components/ui/input";
import { asLang } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";

const TEXT = {
  uz: { show: "Parolni ko‘rsatish", hide: "Parolni yashirish", levels: ["Zaif", "O‘rtacha", "Yaxshi", "Kuchli"] },
  ru: { show: "Показать пароль", hide: "Скрыть пароль", levels: ["Слабый", "Средний", "Хороший", "Надёжный"] },
  en: { show: "Show password", hide: "Hide password", levels: ["Weak", "Fair", "Good", "Strong"] },
};

function computeStrength(value: string): { score: number; barClass: string } {
  if (!value) return { score: 0, barClass: "bg-muted" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^a-zA-Z0-9]/.test(value) || value.length >= 12) score += 1;

  if (score <= 1) return { score: 1, barClass: "bg-rose-500" };
  if (score === 2) return { score: 2, barClass: "bg-amber-500" };
  if (score === 3) return { score: 3, barClass: "bg-blue-500" };
  return { score: 4, barClass: "bg-blue-500" };
}

interface PasswordInputProps extends Omit<React.ComponentProps<typeof Input>, "type"> {
  showStrength?: boolean;
}

/** Accessible password input with show/hide toggle and optional strength meter. */
export function PasswordInput({ className, showStrength = false, value, ...props }: PasswordInputProps) {
  const x = TEXT[asLang(useLocale())];
  const [visible, setVisible] = React.useState(false);
  const strValue = typeof value === "string" ? value : "";
  const strength = showStrength ? computeStrength(strValue) : null;

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Input
          type={visible ? "text" : "password"}
          value={value}
          className={cn("pr-10", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? x.hide : x.show}
          aria-pressed={visible}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {visible ? <EyeOffIcon className="size-4" aria-hidden="true" /> : <EyeIcon className="size-4" aria-hidden="true" />}
        </button>
      </div>

      {showStrength && strength && strValue.length > 0 ? (
        <div className="flex items-center gap-2 pt-0.5">
          <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={cn(
                  "h-1 rounded-full transition-colors",
                  step <= strength.score ? strength.barClass : "bg-muted"
                )}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-muted-foreground">{x.levels[strength.score - 1]}</span>
        </div>
      ) : null}
    </div>
  );
}
