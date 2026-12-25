export type LearningCategory =
  | "All Categories"
  | "Numeracy"
  | "Literacy";

export type LearningGrade = "Grade 1" | "Grade 2";

export interface LearningPreferences {
  defaultGrade: LearningGrade;
  defaultCategory: LearningCategory;
}

const STORAGE_KEY = "learnlink-learning-preferences";

const DEFAULT_PREFERENCES: LearningPreferences = {
  defaultGrade: "Grade 1",
  defaultCategory: "All Categories",
};

export function getLearningPreferences(): LearningPreferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      const validGrades: LearningGrade[] = [
        "Grade 1",
        "Grade 2",
      ];

      const validCategories: LearningCategory[] = [
        "All Categories",
        "Numeracy",
        "Literacy",
      ];

      if (
        validGrades.includes(parsed.defaultGrade) &&
        validCategories.includes(parsed.defaultCategory)
      ) {
        return parsed as LearningPreferences;
      }
    }
  } catch (error) {
    console.error("Unable to load learning preferences:", error);
  }

  return DEFAULT_PREFERENCES;
}

export function saveLearningPreferences(
  preferences: LearningPreferences
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(preferences)
  );
}