import { db, type StudentLessonProgress } from "../database/db";

// Save or update a student's progress for a lesson
export async function saveStudentLessonProgress(
  studentId: number,
  outcomeId: string,
  completedActivities: number[]
) {
  const existing = await db.studentLessonProgress
    .where("[studentId+outcomeId]")
    .equals([studentId, outcomeId])
    .first();

  const progress: StudentLessonProgress = {
    ...(existing?.id !== undefined ? { id: existing.id } : {}),
    studentId,
    outcomeId,
    completedActivities,
    completedAt: new Date(),
  };

  return await db.studentLessonProgress.put(progress);
}

// Get all progress records for one student
export async function getStudentProgress(studentId: number) {
  return await db.studentLessonProgress
    .where("studentId")
    .equals(studentId)
    .toArray();
}

// Get progress for one student in a particular lesson
export async function getStudentLessonProgress(
  studentId: number,
  outcomeId: string
) {
  return await db.studentLessonProgress
    .where("[studentId+outcomeId]")
    .equals([studentId, outcomeId])
    .first();
}

// Delete all progress records for one student
export async function deleteStudentProgress(studentId: number) {
  return await db.studentLessonProgress
    .where("studentId")
    .equals(studentId)
    .delete();
}