import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";
import {
  History,
  Trash2,
  RefreshCw,
  Calendar,
  Languages,
  ArrowRightLeft,
  FolderOpen,
   Copy,
  

} from "lucide-react";

import type { TranslationHistory as TranslationRecord } from "../database/db";

import {
  getTranslationHistory,
  deleteTranslation,
  clearTranslationHistory,
} from "../service/translationHistoryService";

function TranslationHistoryPage() {




    const navigate = useNavigate();

const handleReuse = (item: TranslationRecord) => {
  navigate(
    `/voice?text=${encodeURIComponent(item.originalText)}&source=${encodeURIComponent(item.sourceLanguage)}&target=${encodeURIComponent(item.targetLanguage)}`
  );
};
  const [translations, setTranslations] = useState<TranslationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await getTranslationHistory();
      setTranslations(data);
    } catch (error) {
      console.error("Unable to load translation history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (id?: number) => {
    if (id === undefined) return;

    if (!window.confirm("Delete this translation from history?")) return;

    try {
      await deleteTranslation(id);
      await loadHistory();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Unable to delete translation.");
    }
  };

  const handleClearAll = async () => {
    if (translations.length === 0) return;

    if (!window.confirm("Are you sure you want to clear all translation history?")) {
      return;
    }

    try {
      await clearTranslationHistory();
      await loadHistory();
    } catch (error) {
      console.error("Unable to clear history:", error);
      alert("Unable to clear translation history.");
    }
  };
const handleCopy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    alert("Translation copied successfully!");
  } catch (error) {
    console.error("Copy failed:", error);
    alert("Unable to copy translation.");
  }
};
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <p className="eyebrow">LANGUAGE ACTIVITY</p>
          <h1>Translation History</h1>
          <p>View and manage your previous Hindi and Santali translations.</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button className="toolbar-button" onClick={loadHistory}>
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="toolbar-button"
            onClick={handleClearAll}
            disabled={translations.length === 0}
          >
            <Trash2 size={17} />
            Clear All
          </button>
        </div>
      </div>

      <div className="library-stats">
        <div className="library-stat-card">
          <History size={25} />
          <div>
            <h2>{translations.length}</h2>
            <p>Total Translations</p>
          </div>
        </div>

        <div className="library-stat-card">
          <Languages size={25} />
          <div>
            <h2>
              {translations.filter(
                (item) => item.sourceLanguage === "Hindi"
              ).length}
            </h2>
            <p>From Hindi</p>
          </div>
        </div>

        <div className="library-stat-card">
          <ArrowRightLeft size={25} />
          <div>
            <h2>
              {translations.filter(
                (item) => item.sourceLanguage === "Santali"
              ).length}
            </h2>
            <p>From Santali</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="library-empty">Loading translation history...</div>
      ) : translations.length === 0 ? (
        <div className="library-empty">
          <FolderOpen size={45} />
          <h3>No translation history yet</h3>
          <p>Your successful translations will automatically appear here.</p>
        </div>
      ) : (
        <div className="library-grid">
          {translations.map((item) => (
            <div className="library-card" key={item.id}>
              <div className="library-card-top">
                <Languages size={25} />

                <span className="material-badge">
                  {item.sourceLanguage} → {item.targetLanguage}
                </span>
              </div>

              <h3>Original Text</h3>
              <p>{item.originalText}</p>

              

              <h3>Translated Text</h3>

<p>{item.translatedText}</p>

<button
  className="toolbar-button"
  onClick={() => handleCopy(item.translatedText)}
>
  <Copy size={16} />
  Copy Translation
</button>

              <p className="material-date">
                <Calendar size={15} />
                {new Date(item.createdAt).toLocaleString()}
              </p>

              <div className="library-card-footer">
  <span>Translation #{item.id}</span>

  <div style={{ display: "flex", gap: "8px" }}>
    <button
      className="toolbar-button"
      onClick={() => handleReuse(item)}
    >
      <RefreshCw size={16} />
      Reuse
    </button>

    <button
      className="delete-material-button"
      onClick={() => handleDelete(item.id)}
      aria-label="Delete translation"
    >
      <Trash2 size={17} />
    </button>
  </div>
</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TranslationHistoryPage;