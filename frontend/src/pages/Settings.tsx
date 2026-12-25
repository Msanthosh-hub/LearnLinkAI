import { useEffect, useRef, useState } from "react";

import {
  Languages,
  Database,
  GraduationCap,
  Save,
  CheckCircle,
  Download,
  Upload,
  Trash2,
} from "lucide-react";

import {
  getLanguagePreferences,
  saveLanguagePreferences,
  type LanguagePreferences,
  type SupportedLanguage,
} from "../service/languagePreferenceService";

import {
  getLearningPreferences,
  saveLearningPreferences,
  type LearningPreferences,
  type LearningGrade,
  type LearningCategory,
} from "../service/learningPreferenceService";

import {
  exportLearnLinkBackup,
  restoreLearnLinkBackup,
} from "../service/dataBackupService";


import { clearLearnLinkApplicationData } from "../service/dataManagementService";

export default function Settings() {

    const backupInputRef = useRef<HTMLInputElement>(null);
  const [preferences, setPreferences] =
    useState<LanguagePreferences>(getLanguagePreferences);

  const [learningPreferences, setLearningPreferences] =
    useState<LearningPreferences>(getLearningPreferences);

  const [saved, setSaved] = useState(false);
  const [learningSaved, setLearningSaved] = useState(false);

  useEffect(() => {
    setPreferences(getLanguagePreferences());
    setLearningPreferences(getLearningPreferences());
  }, []);

  const handleLanguageChange = (
    field: keyof LanguagePreferences,
    value: SupportedLanguage
  ) => {
    setPreferences((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSavePreferences = () => {
    if (preferences.sourceLanguage === preferences.targetLanguage) {
      alert("Source and target languages must be different.");
      return;
    }

    saveLanguagePreferences(preferences);
    setSaved(true);
  };

  const handleLearningChange = (
    field: keyof LearningPreferences,
    value: LearningGrade | LearningCategory
  ) => {
    setLearningPreferences((previous) => ({
      ...previous,
      [field]: value,
    }));

    setLearningSaved(false);
  };

  const handleSaveLearningPreferences = () => {
    saveLearningPreferences(learningPreferences);
    setLearningSaved(true);
  };
  const handleExportBackup = async () => {
  try {
    await exportLearnLinkBackup();
    alert("LearnLink AI backup exported successfully!");
  } catch (error) {
    console.error("Backup export failed:", error);
    alert("Unable to export backup. Please try again.");
  }
};

const handleRestoreBackup = async (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const file = event.target.files?.[0];

  if (!file) return;

  const confirmed = window.confirm(
    "Restoring this backup will replace all current LearnLink AI database records and preferences. Continue?"
  );

  if (!confirmed) {
    event.target.value = "";
    return;
  }

  try {
    await restoreLearnLinkBackup(file);

    alert("LearnLink AI backup restored successfully!");

    window.location.reload();
  } catch (error) {
    console.error("Backup restoration failed:", error);

    alert(
      error instanceof Error
        ? error.message
        : "Unable to restore backup."
    );
  } finally {
    event.target.value = "";
  }
};


const handleClearApplicationData = async () => {
  const confirmed = window.confirm(
    "WARNING: This will permanently delete all students, learning materials, translation history, lesson progress and saved preferences. This action cannot be undone. Have you exported a backup? Continue?"
  );

  if (!confirmed) return;

  try {
    await clearLearnLinkApplicationData();

    alert("All LearnLink AI application data has been cleared successfully!");

    window.location.reload();
  } catch (error) {
    console.error("Failed to clear application data:", error);

    alert("Unable to clear application data. Please try again.");
  }
};

  return (
    <div className="page-container settings-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>
            Manage your LearnLink AI preferences and application settings.
          </p>
        </div>
      </div>

      <div className="settings-grid">

        {/* Language Preferences */}
        <section className="settings-card">
          <Languages size={24} />

          <h2>Language Preferences</h2>

          <p>
            Configure the languages used in the learning application.
          </p>

          <label>Default Source Language</label>

          <select
            value={preferences.sourceLanguage}
            onChange={(event) =>
              handleLanguageChange(
                "sourceLanguage",
                event.target.value as SupportedLanguage
              )
            }
          >
            <option value="Hindi">Hindi</option>
            <option value="Santali">Santali</option>
          </select>

          <label>Default Target Language</label>

          <select
            value={preferences.targetLanguage}
            onChange={(event) =>
              handleLanguageChange(
                "targetLanguage",
                event.target.value as SupportedLanguage
              )
            }
          >
            <option value="Santali">Santali</option>
            <option value="Hindi">Hindi</option>
          </select>

          <button
            className="settings-save-button"
            onClick={handleSavePreferences}
          >
            <Save size={17} />
            Save Preferences
          </button>

          {saved && (
            <p className="settings-success">
              <CheckCircle size={17} />
              Language preferences saved successfully!
            </p>
          )}
        </section>

        {/* Learning Preferences */}
        <section className="settings-card">
          <GraduationCap size={24} />

          <h2>Learning Preferences</h2>

          <p>
            Configure default learning settings for students and teachers.
          </p>

          <label>Learning Programme</label>

          <input value="NIPUN Bharat" readOnly />

          <label>Default Grade</label>

          <select
            value={learningPreferences.defaultGrade}
            onChange={(event) =>
              handleLearningChange(
                "defaultGrade",
                event.target.value as LearningGrade
              )
            }
          >
            <option value="Grade 1">Grade 1</option>
            <option value="Grade 2">Grade 2</option>
          </select>

          <label>Default Learning Category</label>

          <select
            value={learningPreferences.defaultCategory}
            onChange={(event) =>
              handleLearningChange(
                "defaultCategory",
                event.target.value as LearningCategory
              )
            }
          >
            <option value="All Categories">All Categories</option>
            <option value="Numeracy">Numeracy</option>
            <option value="Literacy">Literacy</option>
          </select>

          <button
            className="settings-save-button"
            onClick={handleSaveLearningPreferences}
          >
            <Save size={17} />
            Save Learning Preferences
          </button>

          {learningSaved && (
            <p className="settings-success">
              <CheckCircle size={17} />
              Learning preferences saved successfully!
            </p>
          )}
        </section>

{/* Data Management */}
<section className="settings-card">
  <Database size={24} />

  <h2>Data Management</h2>

  <p>
    Manage your locally stored learning information.
  </p>

  <p className="settings-note">
    Your learning materials, student records and translation
    history are stored in the application database.
  </p>

  <button
    type="button"
    className="settings-save-button"
    onClick={handleExportBackup}
  >
    <Download size={17} />
    Export Backup
  </button>

  <input
    ref={backupInputRef}
    type="file"
    accept=".json,application/json"
    style={{ display: "none" }}
    onChange={handleRestoreBackup}
  />

<button
  type="button"
  className="settings-danger-button"
  onClick={handleClearApplicationData}
>
  <Trash2 size={17} />
  Clear Application Data
</button>   

  <button
    type="button"
    className="settings-save-button"
    onClick={() => backupInputRef.current?.click()}
  >
    <Upload size={17} />
    Restore Backup
  </button>
        </section>
      </div>
    </div>
  );
}