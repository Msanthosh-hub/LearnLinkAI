import { useState } from "react";
import {
  getLanguagePreferences,
  type SupportedLanguage,
} from "../service/languagePreferenceService";
import {
  Languages,
  ArrowLeftRight,
  Copy,
  Trash2,
  Sparkles,
  Check,
} from "lucide-react";

import { translateText } from "../service/translationService";
import { saveTranslation } from "../service/translationHistoryService";



import "./Translation.css";

export default function Translation() {
  const [sourceLanguage, setSourceLanguage] = useState(
  () => getLanguagePreferences().sourceLanguage
);

const [targetLanguage, setTargetLanguage] = useState(
  () => getLanguagePreferences().targetLanguage
);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const [translating, setTranslating] = useState(false);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  const swapLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    setInput(output);
    setOutput(input);
    setStatus("");
  };

  const handleTranslate = async () => {
    if (!input.trim()) {
      setStatus("Please enter text to translate.");
      return;
    }

    const sourceCode =
      sourceLanguage === "Hindi" ? "hin_Deva" : "sat_Olck";

    const targetCode =
      targetLanguage === "Hindi" ? "hin_Deva" : "sat_Olck";

    try {
      setTranslating(true);
      setOutput("");
      setStatus("AI is translating your text...");

      const response = await translateText({
        text: input.trim(),
        source_language: sourceCode,
        target_language: targetCode,
      });

      setOutput(response.translated_text);

      try {
        await saveTranslation({
          originalText: input.trim(),
          translatedText: response.translated_text,
          sourceLanguage,
          targetLanguage,
        });

        setStatus("Translation completed and saved to history!");
      } catch (error) {
        console.error("History saving error:", error);
        setStatus("Translation completed, but history could not be saved.");
      }
    } catch (error) {
      console.error("Translation error:", error);

      setStatus(
        error instanceof Error
          ? error.message
          : "Translation failed. Please try again."
      );
    } finally {
      setTranslating(false);
    }
  };

  const copyTranslation = async () => {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus("Unable to copy translation.");
    }
  };

  const clearText = () => {
    setInput("");
    setOutput("");
    setStatus("");
  };

  return (
    <div className="translation-page">
      <div className="translation-header">
        <div>
          <span className="eyebrow">LEARNLINK AI TRANSLATOR</span>
          <h1>Translation Workspace</h1>
          <p>Connect languages. Make learning accessible.</p>
        </div>

        <div className="translation-header-icon">
          <Languages size={30} />
        </div>
      </div>

      <div className="translation-workspace">
        <div className="translation-language-bar">
          <select
            value={sourceLanguage}
            onChange={(event) => {
              setSourceLanguage(event.target.value as SupportedLanguage);
              setOutput("");
              setStatus("");
            }}
          >
            <option value="Hindi">Hindi</option>
            <option value="Santali">Santali</option>
          </select>

          <button
            className="translation-swap-button"
            onClick={swapLanguages}
            title="Swap languages"
            disabled={translating}
          >
            <ArrowLeftRight size={20} />
          </button>

          <select
            value={targetLanguage}
            onChange={(event) => {
             setTargetLanguage(event.target.value as SupportedLanguage);
              setOutput("");
              setStatus("");
            }}
          >
            <option value="Santali">Santali</option>
            <option value="Hindi">Hindi</option>
          </select>
        </div>

        <div className="translation-panels">
          <div className="translation-panel">
            <div className="translation-panel-heading">
              <span>Original Text</span>
              <span>{sourceLanguage}</span>
            </div>

            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Enter your text here..."
              maxLength={2000}
              disabled={translating}
            />

            <div className="translation-panel-footer">
              <span>{input.length}/2000 characters</span>

              <button onClick={clearText} disabled={translating}>
                <Trash2 size={16} />
                Clear
              </button>
            </div>
          </div>

          <div className="translation-panel">
            <div className="translation-panel-heading">
              <span>Translated Text</span>
              <span>{targetLanguage}</span>
            </div>

            <textarea
              value={output}
              readOnly
              placeholder="Your translation will appear here..."
            />

            <div className="translation-panel-footer">
              <span>{output.length} characters</span>

              <button onClick={copyTranslation} disabled={!output}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>

        <div className="translation-action-area">
          <button
            className="translation-submit-button"
            onClick={handleTranslate}
            disabled={translating || !input.trim()}
          >
            <Sparkles size={19} />
            {translating ? "Translating..." : "Translate with AI"}
          </button>
        </div>

        {status && (
          <div className="translation-status">
            {status}
          </div>
        )}
      </div>

      <div className="translation-info-card">
        <Sparkles size={20} />
        <div>
          <h3>Powered by IndicTrans2 AI</h3>
          <p>
            Supporting Hindi and Santali translation to make
            mother-tongue education more accessible.
          </p>
        </div>
      </div>
    </div>
  );
}