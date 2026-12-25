import Dexie, { type EntityTable } from "dexie";

export interface LearningMaterial {
  id?: number;
  outcomeId: string;
  title: string;
  type: "worksheet" | "flashcard";
  content: string[];
  createdAt: Date;
}
export interface LessonProgress {
  outcomeId: string;
  completedActivities: number[];
  completedAt: Date;
}

export interface TranslationHistory {
  id?: number;
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  createdAt: Date;
}

// Student information
export interface Student {
  id?: number;
  name: string;
  grade: string;
  motherTongue: string;
  createdAt: Date;
}
export interface StudentLessonProgress {
  id?: number;
  studentId: number;
  outcomeId: string;
  completedActivities: number[];
  completedAt: Date;
}
class LearnLinkDatabase extends Dexie {
  learningMaterials!: EntityTable<LearningMaterial, "id">;
  lessonProgress!: EntityTable<LessonProgress, "outcomeId">;
  translationHistory!: EntityTable<TranslationHistory, "id">;
  students!: EntityTable<Student, "id">;
  studentLessonProgress!: EntityTable<StudentLessonProgress, "id">;

  constructor() {
    super("LearnLinkDatabase");

    this.version(1).stores({
      learningMaterials: "++id, outcomeId, title, type, createdAt",
    });

    this.version(2).stores({
      learningMaterials: "++id, outcomeId, title, type, createdAt",
      lessonProgress: "outcomeId, completedAt",
    });

    this.version(3).stores({
      learningMaterials: "++id, outcomeId, title, type, createdAt",
      lessonProgress: "outcomeId, completedAt",
      translationHistory: "++id, sourceLanguage, targetLanguage, createdAt",
    });

    // Version 4: Student Management
    this.version(4).stores({
      learningMaterials: "++id, outcomeId, title, type, createdAt",
      lessonProgress: "outcomeId, completedAt",
      translationHistory: "++id, sourceLanguage, targetLanguage, createdAt",
      students: "++id, name, grade, motherTongue, createdAt",
       studentLessonProgress: "++id, studentId, outcomeId, completedAt, [studentId+outcomeId]",


    });
  }
}

export const db = new LearnLinkDatabase();