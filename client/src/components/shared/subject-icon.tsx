import Image from "next/image";
import { cn } from "@/lib/utils";

export function SubjectIcon({ subject, className }: { subject: "physics" | "chemistry" | "biology"; className?: string }) {
  return <Image src={`/images/brand/subject-${subject}.png`} alt="" width={256} height={256} className={cn("size-8 shrink-0", className)} />;
}
