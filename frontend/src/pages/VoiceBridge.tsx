import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { generateSpeech } from "../service/speechService";
import { getLanguagePreferences } from "../service/languagePreferenceService";

import {
  Mic,
  Languages,
  Volume2,
  ArrowLeftRight,
  Trash2,
  Send,
  Ear,
  Copy,
  Square,
} from "lucide-react";

import { translateText } from "../service/translationService";
import { saveTranslation } from "../service/translationHistoryService";

interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

export default function VoiceBridge() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const [searchParams] = useSearchParams();

  // Load saved language preferences
  const [sourceLanguage, setSourceLanguage] = useState(
    () => getLanguagePreferences().sourceLanguage
  );

  const [targetLanguage, setTargetLanguage] = useState(
    () => getLanguagePreferences().targetLanguage
  );

  const [listening, setListening] = useState(false);
  const [translating, setTranslating] = useState(false);

  const [status, setStatus] = useState("Ready to listen");

  // Load previous translation from URL when available
  useEffect(() => {
    const text = searchParams.get("text");

    if (!text) return;

    const source = searchParams.get("source");
    const target = searchParams.get("target");

    setInput(text);

    if (source === "Hindi" || source === "Santali") {
      setSourceLanguage(source);
    }

    if (target === "Hindi" || target === "Santali") {
      setTargetLanguage(target);
    }

    setOutput("");
    setStatus("Previous translation loaded. Ready to translate.");
  }, [searchParams]);
 
  // const [sourceLanguage, setSourceLanguage] = useState("Hindi");
  // const [targetLanguage, setTargetLanguage] = useState("Santali");

  // const [listening, setListening] = useState(false);
  // const [translating, setTranslating] = useState(false);

  // const [status, setStatus] = useState("Ready to listen");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
const audioRef = useRef<HTMLAudioElement | null>(null);
const audioUrlRef = useRef<string | null>(null);
  const phrases = [
    "बैठ जाओ",
    "खड़े हो जाओ",
    "ध्यान से सुनो",
    "अपनी किताब खोलो",
    "बहुत अच्छा",
    "तुम्हारा नाम क्या है?",
  ];

  const swapLanguages = () => {
    if (listening || translating) return;

    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);

    setInput("");
    setOutput("");
    setStatus("Languages switched");
  };

  const startRecording = () => {
    const browserWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };

    const SpeechRecognition =
      browserWindow.SpeechRecognition ||
      browserWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    if (sourceLanguage !== "Hindi") {
      alert(
        "Speech recognition is currently configured for Hindi. Santali recognition requires a separate language engine."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = "hi-IN";
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let transcript = "";

        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + " ";
        }

        setInput(transcript.trim());
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);

        setListening(false);

        if (event.error === "not-allowed") {
          setStatus("Microphone permission denied");
        } else {
          setStatus("Recognition error: " + event.error);
        }
      };

      recognition.onend = () => {
        setListening(false);
        setStatus("Recording stopped");
      };

      recognitionRef.current = recognition;
      recognition.start();

      setListening(true);
      setStatus("Listening... Speak now");
    } catch (error) {
      console.error(error);
      setStatus("Unable to start recording");
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();

    setListening(false);
    setStatus("Recording stopped");
  };

  const clearText = () => {
    if (listening) {
      recognitionRef.current?.stop();
    }

    setListening(false);
    setInput("");
    setOutput("");
    setStatus("Ready to listen");
  };

  const translate = async () => {
    if (!input.trim()) {
      alert("Please enter or record some text first.");
      return;
    }

    if (listening) {
      stopRecording();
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
} catch (historyError) {
  console.error("History saving error:", historyError);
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

  const speakText = async () => {
  if (!output.trim()) {
    alert("There is no translated text to play.");
    return;
  }

  // Santali TTS is not integrated yet
  if (targetLanguage !== "Hindi") {
    setStatus("Santali audio support is coming soon.");
    return;
  }

  try {
    // Stop previous audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    // Release previous audio URL
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    setStatus("Generating Hindi audio...");

    const audioUrl = await generateSpeech(
      output,
      "hi-IN-SwaraNeural"
    );

    audioUrlRef.current = audioUrl;

    const audio = new Audio(audioUrl);

    audioRef.current = audio;

    audio.onended = () => {
      setStatus("Audio playback completed.");
      URL.revokeObjectURL(audioUrl);
      audioUrlRef.current = null;
      audioRef.current = null;
    };

    audio.onerror = () => {
      setStatus("Audio playback failed.");
      URL.revokeObjectURL(audioUrl);
      audioUrlRef.current = null;
      audioRef.current = null;
    };

    await audio.play();

    setStatus("Playing Hindi audio...");

  } catch (error) {
    console.error("Speech generation error:", error);
    setStatus("Unable to generate audio. Please try again.");
  }
};

   

  const copyText = async () => {
    if (!input.trim()) {
      alert("There is no text to copy.");
      return;
    }

    try {
      await navigator.clipboard.writeText(input);
      alert("Text copied successfully!");
    } catch {
      alert("Unable to copy text.");
    }
  };

  return (
    <div className="voice-page">

      <div className="voice-header">
        <div>
          <span className="eyebrow">LIVE VOICE BRIDGE</span>

          <h1>आवाज़ सेतु</h1>

          <p>
            Breaking language barriers in the classroom.
          </p>
        </div>

        <div className="latency-badge">
          <span>●</span>
          AI Translation Module
        </div>
      </div>

      <div className="language-switcher">

        <div>
          <span>FROM</span>
          <h3>{sourceLanguage}</h3>
        </div>

        <button
          onClick={swapLanguages}
          disabled={listening || translating}
        >
          <ArrowLeftRight size={22} />
        </button>

        <div>
          <span>TO</span>
          <h3>{targetLanguage}</h3>
        </div>

      </div>

      <div className="voice-workspace">

        <div className="voice-input">

          <div className="voice-card-heading">
            <Languages size={20} />
            <h3>Teacher's Speech</h3>
          </div>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="यहाँ हिंदी में लिखें या माइक्रोफोन से बोलें..."
          />

          <button
            className="mic-button"
            onClick={listening ? stopRecording : startRecording}
            disabled={translating}
          >
            {listening ? (
              <Square size={25} />
            ) : (
              <Mic size={28} />
            )}
          </button>

          <p className="voice-hint">{status}</p>

          <button
            className="toolbar-button"
            onClick={copyText}
          >
            <Copy size={16} />
            Copy Text
          </button>

        </div>

        <div className="voice-output">

          <div className="voice-card-heading">
            <Ear size={20} />
            <h3>Student's Language</h3>
          </div>

          <div className="translation-result">
            {translating
              ? "Translating with IndicTrans2 AI..."
              : output || "Translated text will appear here..."}
          </div>

          <button
            className="speaker-button"
            onClick={speakText}
            disabled={translating || !output}
          >
            <Volume2 size={20} />
            Listen to translation
          </button>

        </div>

      </div>

      <div className="voice-actions">

        <button
          className="clear-button"
          onClick={clearText}
          disabled={translating}
        >
          <Trash2 size={18} />
          Clear
        </button>

        <button
          className="translate-button"
          onClick={translate}
          disabled={translating}
        >
          <Send size={18} />
          {translating ? "Translating..." : "Translate"}
        </button>

      </div>

      <div className="quick-phrases">

        <h3>Quick Classroom Phrases</h3>

        <div className="phrase-grid">

          {phrases.map((phrase, index) => (
            <button
              key={index}
              className="phrase-card"
              onClick={() => setInput(phrase)}
            >
              {phrase}
            </button>
          ))}

        </div>

      </div>

    </div>
  );
}