import { db, type TranslationHistory } from "../database/db";

// Save a successful translation
export async function saveTranslation(
  translation: Omit<TranslationHistory, "id" | "createdAt">
) {
  return await db.translationHistory.add({
    ...translation,
    createdAt: new Date(),
  });
}

// Get all translation history
export async function getTranslationHistory() {
  return await db.translationHistory
    .orderBy("createdAt")
    .reverse()
    .toArray();
}

// Delete one translation
export async function deleteTranslation(id: number) {
  return await db.translationHistory.delete(id);
}

// Clear all translation history
export async function clearTranslationHistory() {
  return await db.translationHistory.clear();
}