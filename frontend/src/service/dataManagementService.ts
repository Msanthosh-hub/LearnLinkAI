import { db } from "../database/db";

export async function clearLearnLinkApplicationData(): Promise<void> {
  // Clear all database tables in one transaction.
  await db.transaction(
    "rw",
    [
      db.learningMaterials,
      db.lessonProgress,
      db.translationHistory,
      db.students,
      db.studentLessonProgress,
    ],
    async () => {
      await db.learningMaterials.clear();
      await db.lessonProgress.clear();
      await db.translationHistory.clear();
      await db.students.clear();
      await db.studentLessonProgress.clear();
    }
  );

  // Reset saved application preferences.
  localStorage.removeItem("learnlink-language-preferences");
  localStorage.removeItem("learnlink-learning-preferences");
}