"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, DownloadIcon, EyeOffIcon, PlayIcon, SparklesIcon, Trash2Icon, UploadCloudIcon, VideoIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { sampleCourses } from "@/data/courses";
import { api, useSession } from "@/lib/api/client";
import { asLang, type L } from "@/lib/science/i18n";
import { cn } from "@/lib/utils";
import { canUploadVideo, MAX_VIDEO_BYTES, type VideoLesson } from "@/lib/videos";

type Subject = VideoLesson["subject"];
const SUBJECTS: Record<Subject, L & { gradient: string }> = {
  physics: { uz: "Fizika", ru: "Физика", en: "Physics", gradient: "from-blue-600 to-slate-900" },
  chemistry: { uz: "Kimyo", ru: "Химия", en: "Chemistry", gradient: "from-teal-600 to-slate-900" },
  biology: { uz: "Biologiya", ru: "Биология", en: "Biology", gradient: "from-indigo-600 to-slate-900" },
};
const T = {
  title: { uz: "Video darslar", ru: "Видеоуроки", en: "Video lessons" },
  lead: { uz: "O‘qituvchilar yuklagan darslarni ko‘ring yoki yuklab oling.", ru: "Смотрите или скачивайте уроки учителей.", en: "Watch or download lessons uploaded by teachers." },
  upload: { uz: "Video yuklash", ru: "Загрузить видео", en: "Upload a video" },
  all: { uz: "Hammasi", ru: "Все", en: "All" },
  empty: { uz: "Hozircha video dars yo‘q. O‘qituvchi yuklashi bilan shu yerda chiqadi.", ru: "Видеоуроков пока нет. Они появятся здесь после загрузки учителем.", en: "No video lessons yet. They appear here as soon as a teacher uploads one." },
  emptyTeacher: { uz: "Hozircha video dars yo‘q. Birinchi darsingizni yuklang.", ru: "Видеоуроков пока нет. Загрузите первый урок.", en: "No video lessons yet. Upload your first one." },
  failed: { uz: "Videolar ro‘yxati ochilmadi.", ru: "Не удалось загрузить список видео.", en: "The video list did not load." },
  retry: { uz: "Qayta urinish", ru: "Повторить", en: "Try again" },
  loading: { uz: "Yuklanmoqda…", ru: "Загрузка…", en: "Loading…" },
  grade: { uz: "sinf", ru: "класс", en: "grade" },
  classOnly: { uz: "Faqat sinfim uchun", ru: "Только для моих классов", en: "My classes only" },
  download: { uz: "Yuklab olish", ru: "Скачать", en: "Download" },
  publish: { uz: "Hammaga ochish", ru: "Открыть всем", en: "Publish to everyone" },
  hide: { uz: "Yashirish", ru: "Скрыть", en: "Unpublish" },
  remove: { uz: "O‘chirish", ru: "Удалить", en: "Delete" },
  sure: { uz: "Butunlay o‘chirilsinmi?", ru: "Удалить навсегда?", en: "Delete for good?" },
  actionFailed: { uz: "Bajarilmadi. Qayta urinib ko‘ring.", ru: "Не получилось. Попробуйте ещё раз.", en: "That did not work. Please try again." },
  ai: { uz: "AI ustoz bilan o‘rganing", ru: "Учитесь с ИИ-учителем", en: "Learn with the AI teacher" },
  aiLead: { uz: "210 ta tajribani ustoz qadamma-qadam tushuntiradi va savollarga javob beradi.", ru: "Учитель шаг за шагом объясняет 210 опытов и отвечает на вопросы.", en: "The teacher explains 210 experiments step by step and answers questions." },
  aiOpen: { uz: "Laboratoriyaga kirish", ru: "Открыть лаборатории", en: "Open the labs" },
  file: { uz: "Video fayl", ru: "Видеофайл", en: "Video file" },
  pick: { uz: "Faylni tanlang yoki shu yerga tashlang", ru: "Выберите файл или перетащите его сюда", en: "Choose a file or drop it here" },
  limits: { uz: "MP4 yoki WebM, 300 MB gacha", ru: "MP4 или WebM, до 300 МБ", en: "MP4 or WebM, up to 300 MB" },
  name: { uz: "Dars nomi", ru: "Название урока", en: "Lesson title" },
  about: { uz: "Qisqa tavsif", ru: "Краткое описание", en: "Short description" },
  subject: { uz: "Fan", ru: "Предмет", en: "Subject" },
  gradeLabel: { uz: "Sinf", ru: "Класс", en: "Grade" },
  course: { uz: "Kurs", ru: "Курс", en: "Course" },
  noCourse: { uz: "Kurssiz", ru: "Без курса", en: "No course" },
  send: { uz: "Yuklash", ru: "Загрузить", en: "Upload" },
  cancel: { uz: "Bekor qilish", ru: "Отмена", en: "Cancel" },
  note: { uz: "Video avval faqat sinflaringizga ko‘rinadi. Admin tasdiqlasa, hammaga ochiladi.", ru: "Сначала видео видят только ваши классы. После одобрения администратором — все.", en: "At first only your classes see the video. Once an admin approves it, everyone does." },
  noteAdmin: { uz: "Admin yuklagan video darhol hammaga ko‘rinadi.", ru: "Видео администратора сразу видно всем.", en: "Videos uploaded by an admin are visible to everyone at once." },
  too_large: { uz: "Fayl 300 MB dan katta. Videoni siqib, qayta urinib ko‘ring.", ru: "Файл больше 300 МБ. Сожмите видео и попробуйте снова.", en: "The file is over 300 MB. Compress it and try again." },
  bad_type: { uz: "Brauzer bu videoni ocha olmaydi. MP4 (H.264) formatida saqlab, qayta yuklang.", ru: "Браузер не может открыть это видео. Сохраните его в MP4 (H.264).", en: "Browsers cannot play this video. Save it as MP4 (H.264) and try again." },
  quota: { uz: "Video chegarasiga yetdingiz. Eskisini o‘chirib, joy oching.", ru: "Достигнут лимит видео. Удалите старое, чтобы освободить место.", en: "You have reached the video limit. Delete an old one to make room." },
  no_space: { uz: "Serverda joy qolmagan. Administratorga xabar bering.", ru: "На сервере нет места. Сообщите администратору.", en: "The server is out of space. Tell the administrator." },
  upload_failed: { uz: "Video yuklanmadi. Internetni tekshirib, qayta urinib ko‘ring.", ru: "Видео не загрузилось. Проверьте интернет и попробуйте снова.", en: "The upload failed. Check your connection and try again." },
} satisfies Record<string, L>;

const KEY = ["videos"] as const;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
const chip = (on: boolean) => cn("rounded-full border px-4 py-2 text-sm font-bold transition", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary");

/** Lessons uploaded by teachers. With `course` it lists only that course's videos. */
export function VideoLessons({ course }: { course?: string }) {
  const lang = asLang(useLocale());
  const { data: user } = useSession();
  const list = useQuery({ queryKey: [...KEY, user?.id ?? null], queryFn: async () => (await api<{ videos: VideoLesson[] }>("/videos")).videos });
  const [subject, setSubject] = React.useState<Subject | null>(null);
  const [open, setOpen] = React.useState<VideoLesson | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const teacher = canUploadVideo(user?.role);
  const mine = (list.data ?? []).filter((v) => !course || v.course === course);
  const shown = mine.filter((v) => !subject || v.subject === subject);
  // a student on a course page without videos needs no empty box
  if (course && !teacher && !mine.length) return null;

  return (
    <section className={course ? "" : "container-page py-14"} aria-labelledby="video-lessons">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="video-lessons" className="flex items-center gap-3 font-display text-2xl font-black text-foreground sm:text-3xl">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-900 text-white shadow-lg shadow-blue-600/30"><VideoIcon className="size-5" aria-hidden="true" /></span>
            {T.title[lang]}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{T.lead[lang]}</p>
        </div>
        {teacher ? <Button onClick={() => setUploading(true)}><UploadCloudIcon className="size-4" aria-hidden="true" />{T.upload[lang]}</Button> : null}
      </div>

      {!course ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className={chip(!subject)} aria-pressed={!subject} onClick={() => setSubject(null)}>{T.all[lang]}</button>
          {(Object.keys(SUBJECTS) as Subject[]).map((s) => (
            <button key={s} type="button" className={chip(subject === s)} aria-pressed={subject === s} onClick={() => setSubject(s)}>{SUBJECTS[s][lang]}</button>
          ))}
        </div>
      ) : null}

      {list.isError ? (
        <div className="mt-5 rounded-2xl border border-border bg-card p-6 text-center text-sm">
          <p>{T.failed[lang]}</p>
          <Button variant="outline" className="mt-3" onClick={() => void list.refetch()}>{T.retry[lang]}</Button>
        </div>
      ) : list.isLoading ? (
        <p className="mt-5 animate-pulse rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">{T.loading[lang]}</p>
      ) : shown.length ? (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((v) => (
            <li key={v.id}>
              <button type="button" onClick={() => setOpen(v)} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition hover:-translate-y-0.5 hover:border-primary hover:shadow-lg">
                <span className={`relative grid aspect-video w-full place-items-center bg-gradient-to-br ${SUBJECTS[v.subject].gradient}`}>
                  <span className="grid size-14 place-items-center rounded-full bg-white/90 text-slate-900 shadow-lg transition group-hover:scale-110"><PlayIcon className="ml-1 size-6 fill-current" aria-hidden="true" /></span>
                  {v.duration ? <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-xs font-bold text-white">{clock(v.duration)}</span> : null}
                </span>
                <span className="flex flex-1 flex-col gap-2 p-4">
                  <span className="flex flex-wrap gap-1.5">
                    <Badge>{SUBJECTS[v.subject][lang]}</Badge>
                    <Badge variant="secondary">{v.grade}-{T.grade[lang]}</Badge>
                    {!v.published ? <Badge variant="demo"><EyeOffIcon aria-hidden="true" />{T.classOnly[lang]}</Badge> : null}
                  </span>
                  <span className="font-bold leading-snug text-foreground">{v.title}</span>
                  <span className="mt-auto text-sm text-muted-foreground">{v.teacher}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hero-glow mt-5 rounded-[20px] p-10 text-center text-white">
          <span className="art-float mx-auto flex size-16 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl"><PlayIcon className="ml-1 size-7 fill-current" aria-hidden="true" /></span>
          <p className="mx-auto mt-5 max-w-md text-sm font-semibold text-slate-200">{T[teacher ? "emptyTeacher" : "empty"][lang]}</p>
        </div>
      )}

      {!course ? (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[20px] bg-gradient-to-r from-blue-700 to-blue-900 p-6 text-white shadow-xl shadow-blue-900/20">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><SparklesIcon className="size-6" aria-hidden="true" /></span>
          <div className="min-w-52 flex-1">
            <p className="text-lg font-extrabold">{T.ai[lang]}</p>
            <p className="text-sm text-blue-100">{T.aiLead[lang]}</p>
          </div>
          <Link href="/labs" className="rounded-lg bg-white px-6 py-3 text-sm font-extrabold text-slate-900 transition hover:bg-blue-50 hover:shadow-lg">{T.aiOpen[lang]}</Link>
        </div>
      ) : null}

      <Player video={open} admin={user?.role === "admin"} onClose={() => setOpen(null)} />
      <Dialog open={uploading} onOpenChange={setUploading}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto">
          <DialogTitle>{T.upload[lang]}</DialogTitle>
          <DialogDescription>{T[user?.role === "admin" ? "noteAdmin" : "note"][lang]}</DialogDescription>
          <UploadForm course={course} onDone={() => setUploading(false)} />
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Player({ video, admin, onClose }: { video: VideoLesson | null; admin: boolean; onClose: () => void }) {
  const lang = asLang(useLocale());
  const qc = useQueryClient();
  const [sure, setSure] = React.useState(false);
  const [error, setError] = React.useState(false);
  const close = () => { setSure(false); setError(false); onClose(); };
  async function act(init: { method: string; body?: unknown }) {
    try {
      setError(false);
      await api(`/videos/${video!.id}`, init);
      await qc.invalidateQueries({ queryKey: KEY });
      close();
    } catch {
      setError(true);
    }
  }
  return (
    <Dialog open={Boolean(video)} onOpenChange={(on) => !on && close()}>
      {video ? (
        <DialogContent className="max-h-[94dvh] overflow-y-auto p-4 sm:max-w-4xl sm:p-6">
          <DialogTitle className="pr-8 leading-snug">{video.title}</DialogTitle>
          <video key={video.id} src={`/api/videos/${video.id}/file`} controls autoPlay playsInline className="aspect-video w-full rounded-xl bg-black" />
          <DialogDescription className="whitespace-pre-line">{`${video.teacher} · ${SUBJECTS[video.subject][lang]} · ${video.grade}-${T.grade[lang]}`}{video.description ? `\n${video.description}` : ""}</DialogDescription>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" asChild>
              <a href={`/api/videos/${video.id}/file?download=1`} download><DownloadIcon className="size-4" aria-hidden="true" />{T.download[lang]} · {mb(video.size)}</a>
            </Button>
            {admin ? (
              <Button variant="outline" onClick={() => void act({ method: "PATCH", body: { published: !video.published } })}>
                {video.published ? <EyeOffIcon className="size-4" aria-hidden="true" /> : <CheckIcon className="size-4" aria-hidden="true" />}{T[video.published ? "hide" : "publish"][lang]}
              </Button>
            ) : null}
            {admin || video.mine ? (
              <Button variant="outline" className="ml-auto text-destructive" onClick={() => (sure ? void act({ method: "DELETE" }) : setSure(true))}>
                <Trash2Icon className="size-4" aria-hidden="true" />{T[sure ? "sure" : "remove"][lang]}
              </Button>
            ) : null}
          </div>
          {error ? <p role="alert" className="text-sm font-semibold text-destructive">{T.actionFailed[lang]}</p> : null}
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

/** Opens the file in this browser first: a video that does not play here will not play for pupils either. */
function probe(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    const finish = (value: number | null) => { clearTimeout(timer); URL.revokeObjectURL(url); resolve(value); };
    const timer = setTimeout(() => finish(0), 8000);
    v.preload = "metadata";
    v.onloadedmetadata = () => finish(v.videoWidth ? (Number.isFinite(v.duration) ? Math.round(v.duration) : 0) : null);
    v.onerror = () => finish(null);
    v.src = url;
  });
}

type Failure = "too_large" | "bad_type" | "quota" | "no_space" | "upload_failed";
const field = "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

function UploadForm({ course, onDone }: { course?: string; onDone: () => void }) {
  const lang = asLang(useLocale());
  const qc = useQueryClient();
  const [file, setFile] = React.useState<File | null>(null);
  const [duration, setDuration] = React.useState(0);
  const [title, setTitle] = React.useState("");
  const [progress, setProgress] = React.useState<number | null>(null);
  const [error, setError] = React.useState<Failure | null>(null);
  const [over, setOver] = React.useState(false);
  const xhr = React.useRef<XMLHttpRequest | null>(null);
  React.useEffect(() => () => xhr.current?.abort(), []);

  async function choose(next: File | undefined) {
    if (!next) return;
    setError(null);
    setFile(null);
    if (next.size > MAX_VIDEO_BYTES) return setError("too_large");
    const seconds = await probe(next);
    if (seconds === null) return setError("bad_type");
    setDuration(seconds);
    setFile(next);
    setTitle((t) => t || next.name.replace(/\.[^.]+$/, "").slice(0, 120));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    const form = new FormData(event.currentTarget);
    const meta = { title: title.trim(), description: String(form.get("description")).trim(), subject: form.get("subject"), grade: Number(form.get("grade")), course: form.get("course") || null, duration };
    setError(null);
    setProgress(0);
    // fetch cannot report upload progress, XMLHttpRequest can
    const request = new XMLHttpRequest();
    xhr.current = request;
    const failed = (reason: Failure) => { setProgress(null); setError(reason); };
    request.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    request.onerror = () => failed("upload_failed");
    request.onabort = () => setProgress(null);
    request.onload = () => {
      if (request.status === 201) {
        void qc.invalidateQueries({ queryKey: KEY });
        return onDone();
      }
      const reason = (() => { try { return JSON.parse(request.responseText).error.details.file as string; } catch { return ""; } })();
      failed(reason === "too_large" || reason === "bad_type" || reason === "quota" || reason === "no_space" ? reason : "upload_failed");
    };
    request.open("POST", "/api/videos");
    request.setRequestHeader("Content-Type", "application/octet-stream");
    request.setRequestHeader("x-video-meta", encodeURIComponent(JSON.stringify(meta)));
    request.send(file);
  }

  const busy = progress !== null;
  return (
    <form onSubmit={submit} className="space-y-3 text-sm font-semibold text-foreground">
      <label
        className={cn("flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed p-5 text-center transition focus-within:ring-2 focus-within:ring-ring", over ? "border-primary bg-primary/10" : "border-border hover:border-primary")}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) void choose(e.dataTransfer.files[0]); }}
      >
        <UploadCloudIcon className="size-8 text-primary" aria-hidden="true" />
        <span className="max-w-full break-words">{file ? `${file.name} · ${mb(file.size)}${duration ? ` · ${clock(duration)}` : ""}` : T.pick[lang]}</span>
        <span className="text-xs font-normal text-muted-foreground">{T.limits[lang]}</span>
        <input type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" className="sr-only" aria-label={T.file[lang]} disabled={busy} onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <label className="block">{T.name[lang]}
        <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} maxLength={120} disabled={busy} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">{T.subject[lang]}
          <select name="subject" className={field} defaultValue={course ? "chemistry" : "physics"} disabled={busy}>
            {(Object.keys(SUBJECTS) as Subject[]).map((s) => <option key={s} value={s}>{SUBJECTS[s][lang]}</option>)}
          </select>
        </label>
        <label className="block">{T.gradeLabel[lang]}
          <select name="grade" className={field} defaultValue="8" disabled={busy}>
            {[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
      </div>
      <label className="block">{T.course[lang]}
        <select name="course" className={field} defaultValue={course ?? ""} disabled={busy}>
          <option value="">{T.noCourse[lang]}</option>
          {sampleCourses.map((c) => <option key={c.slug} value={c.slug}>{c.title[lang]}</option>)}
        </select>
      </label>
      <label className="block">{T.about[lang]}
        <textarea name="description" className={field} rows={2} maxLength={1000} disabled={busy} />
      </label>
      {busy ? (
        <div role="progressbar" aria-label={T.upload[lang]} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} /></div>
          <p className="mt-1 text-right font-mono text-xs text-muted-foreground">{progress}%</p>
        </div>
      ) : null}
      {error ? <p role="alert" className="text-sm text-destructive">{T[error][lang]}</p> : null}
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={() => (busy ? xhr.current?.abort() : onDone())}>{T.cancel[lang]}</Button>
        <Button type="submit" disabled={!file || busy}>{T.send[lang]}</Button>
      </div>
    </form>
  );
}
