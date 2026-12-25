import { db } from "../database/db";

import type {
  LearningMaterial,
  LessonProgress,
  TranslationHistory,
  Student,
  StudentLessonProgress,
} from "../database/db";

interface LearnLinkBackup {
  application: string;
  version: string;
  exportedAt: string;
  preferences: {
    language: string | null;
    learning: string | null;
  };
  data: {
    learningMaterials: unknown[];
    lessonProgress: unknown[];
    translationHistory: unknown[];
    students: unknown[];
    studentLessonProgress: unknown[];
  };
}

export async function exportLearnLinkBackup(): Promise<void> {
  const backup: LearnLinkBackup = {
    application: "LearnLink AI",
    version: "1.0.0",
    exportedAt: new Date().toISOString(),

    preferences: {
      language: localStorage.getItem("learnlink-language-preferences"),
      learning: localStorage.getItem("learnlink-learning-preferences"),
    },

    data: {
      learningMaterials: await db.learningMaterials.toArray(),
      lessonProgress: await db.lessonProgress.toArray(),
      translationHistory: await db.translationHistory.toArray(),
      students: await db.students.toArray(),
      studentLessonProgress: await db.studentLessonProgress.toArray(),
    },
  };

  const json = JSON.stringify(backup, null, 2);

  const blob = new Blob([json], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `LearnLinkAI_Backup_${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function validatePreferences(
  value: unknown,
  type: "language" | "learning"
): boolean {
  if (value === null) return true;

  if (typeof value !== "string") return false;

  try {
    const parsed: unknown = JSON.parse(value);

    if (!isObject(parsed)) return false;

    if (type === "language") {
      return (
        (parsed.sourceLanguage === "Hindi" ||
          parsed.sourceLanguage === "Santali") &&
        (parsed.targetLanguage === "Hindi" ||
          parsed.targetLanguage === "Santali")
      );
    }

    return (
      (parsed.defaultGrade === "Grade 1" ||
        parsed.defaultGrade === "Grade 2") &&
      (parsed.defaultCategory === "All Categories" ||
        parsed.defaultCategory === "Numeracy" ||
        parsed.defaultCategory === "Literacy")
    );
  } catch {
    return false;
  }
}

function validateBackup(value: unknown): value is LearnLinkBackup {
  if (!isObject(value)) return false;

  if (
    value.application !== "LearnLink AI" ||
    value.version !== "1.0.0" ||
    !isObject(value.preferences) ||
    !isObject(value.data)
  ) {
    return false;
  }

  const tableNames = [
    "learningMaterials",
    "lessonProgress",
    "translationHistory",
    "students",
    "studentLessonProgress",
  ];

  for (const table of tableNames) {
    if (!Array.isArray(value.data[table])) {
      return false;
    }
  }

  return (
    validatePreferences(value.preferences.language, "language") &&
    validatePreferences(value.preferences.learning, "learning")
  );
}

function restoreDates(records: unknown[]): Record<string, unknown>[] {
  return records.map((record) => {
    if (!isObject(record)) {
      throw new Error("Invalid record found in backup.");
    }

    const restored = { ...record };

    for (const field of ["createdAt", "completedAt"]) {
      if (typeof restored[field] === "string") {
        const date = new Date(restored[field] as string);

        if (Number.isNaN(date.getTime())) {
          throw new Error("Invalid date found in backup.");
        }

        restored[field] = date;
      }
    }

    return restored;
  });
}

export async function restoreLearnLinkBackup(file: File): Promise<void> {
  const text = await file.text();

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  if (!validateBackup(parsed)) {
    throw new Error(
      "Invalid LearnLink AI backup. Please select a valid backup file."
    );
  }

  const data = parsed.data;

  const learningMaterials = restoreDates(
    data.learningMaterials
  ) as unknown as LearningMaterial[];

  const lessonProgress = restoreDates(
    data.lessonProgress
  ) as unknown as LessonProgress[];

  const translationHistory = restoreDates(
    data.translationHistory
  ) as unknown as TranslationHistory[];

  const students = restoreDates(
    data.students
  ) as unknown as Student[];

  const studentLessonProgress = restoreDates(
    data.studentLessonProgress
  ) as unknown as StudentLessonProgress[];

  // Restore all database tables in one transaction.
  // If a database operation fails, the transaction rolls back.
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

      await db.learningMaterials.bulkPut(learningMaterials);
      await db.lessonProgress.bulkPut(lessonProgress);
      await db.translationHistory.bulkPut(translationHistory);
      await db.students.bulkPut(students);
      await db.studentLessonProgress.bulkPut(studentLessonProgress);
    }
  );

  // Restore preferences after successful database restoration.
  if (parsed.preferences.language === null) {
    localStorage.removeItem("learnlink-language-preferences");
  } else {
    localStorage.setItem(
      "learnlink-language-preferences",
      parsed.preferences.language
    );
  }

  if (parsed.preferences.learning === null) {
    localStorage.removeItem("learnlink-learning-preferences");
  } else {
    localStorage.setItem(
      "learnlink-learning-preferences",
      parsed.preferences.learning
    );
  }
}