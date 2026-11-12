"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, useRouter } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api/client";
import { errorKey } from "./login-form";
import { toast } from "sonner";
import { Loader2Icon, ShieldCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

type ResetValues = {
  password: string;
  confirmPassword: string;
};

export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const tValidation = useTranslations("Auth.validation");

  const form = useForm<ResetValues>({
    defaultValues: { password: "", confirmPassword: "" },
    resolver: zodResolver(
      z
        .object({
          password: z.string().min(8, tValidation("password")),
          confirmPassword: z.string(),
        })
        .refine((values) => values.password === values.confirmPassword, {
          path: ["confirmPassword"],
          message: tValidation("passwordMatch"),
        })
    ),
  });

  const isSubmitting = form.formState.isSubmitting;
  const token = useSearchParams().get("token");
  const router = useRouter();
  const locale = useLocale();

  async function onSubmit(values: ResetValues) {
    try {
      await api("/auth/reset-password", { body: { token, password: values.password } });
      toast.success(t("resetSuccess"));
      router.replace("/login", { locale });
    } catch (error) {
      toast.error(t(`errors.${errorKey(error instanceof ApiError ? error.code : "server_error")}`));
    }
  }

  if (!token) {
    return (
      <div className="space-y-3">
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[13px] text-amber-800">
          {t("errors.invalid_token")}
        </p>
        <Link href="/forgot-password" className="text-[13.5px] font-semibold text-primary underline-offset-4 hover:underline">
          {t("sendResetLink")}
        </Link>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("newPassword")}</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("confirmPassword")}</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="accentGradient" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ShieldCheckIcon className="size-4" aria-hidden="true" />
          )}
          {t("submitReset")}
        </Button>
      </form>
    </Form>
  );
}
