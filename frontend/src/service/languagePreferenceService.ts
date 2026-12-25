export type SupportedLanguage = "Hindi" | "Santali";

export interface LanguagePreferences {
  sourceLanguage: SupportedLanguage;
  targetLanguage: SupportedLanguage;
}

const STORAGE_KEY = "learnlink-language-preferences";

const DEFAULT_PREFERENCES: LanguagePreferences = {
  sourceLanguage: "Hindi",
  targetLanguage: "Santali",
};

// Get saved language preferences
export function getLanguagePreferences(): LanguagePreferences {
  try {
    const savedPreferences = localStorage.getItem(STORAGE_KEY);

    if (savedPreferences) {
      const parsed = JSON.parse(savedPreferences);

      if (
        (parsed.sourceLanguage === "Hindi" ||
          parsed.sourceLanguage === "Santali") &&
        (parsed.targetLanguage === "Hindi" ||
          parsed.targetLanguage === "Santali")
      ) {
        return parsed as LanguagePreferences;
      }
    }
  } catch (error) {
    console.error("Unable to load language preferences:", error);
  }

  return DEFAULT_PREFERENCES;
}

// Save language preferences
export function saveLanguagePreferences(
  preferences: LanguagePreferences
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(preferences)
  );
}