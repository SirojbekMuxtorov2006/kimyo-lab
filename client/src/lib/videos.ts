/** Limits and types shared by the upload form and the server. */
export const MAX_VIDEO_BYTES = 300 * 1024 * 1024;
export const MAX_VIDEOS_PER_TEACHER = 40;
export const VIDEO_UPLOADERS = ["teacher", "tutor", "school_admin", "admin"] as const;
export const canUploadVideo = (role?: string) => VIDEO_UPLOADERS.some((r) => r === role);

export interface VideoLesson {
  id: string;
  title: string;
  description: string;
  subject: "physics" | "chemistry" | "biology";
  grade: number;
  course: string | null;
  size: number;
  duration: number;
  published: boolean;
  createdAt: string;
  teacher: string;
  mine: boolean;
}
