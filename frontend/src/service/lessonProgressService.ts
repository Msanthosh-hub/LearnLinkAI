import { db } from "../database/db";
import type { LessonProgress } from "../database/db";

// Get progress for a particular lesson
export async function getLessonProgress(outcomeId: string) {
  return await db.lessonProgress.get(outcomeId);
}

// Save or update lesson progress
export async function saveLessonProgress(
  outcomeId: string,
  completedActivities: number[]
) {
  const progress: LessonProgress = {
    outcomeId,
    completedActivities,
    completedAt: new Date()
  };

  return await db.lessonProgress.put(progress);
}

// Get progress for all lessons
export async function getAllLessonProgress() {
  return await db.lessonProgress.toArray();
}

// Delete progress for a particular lesson
export async function deleteLessonProgress(outcomeId: string) {
  return await db.lessonProgress.delete(outcomeId);
}