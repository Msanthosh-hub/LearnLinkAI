import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  BookOpen,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import { flashcards } from "../database/flashcardContent";
import "./Flashcards.css";

type CardStatus = "known" | "review";

const STORAGE_KEY = "learnlink-flashcard-progress";

function loadProgress(): Record<string, CardStatus> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function Flashcards() {
  const [grade, setGrade] = useState("All Grades");
  const [category, setCategory] = useState("All Subjects");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] =
    useState<Record<string, CardStatus>>(loadProgress);

  const filteredCards = useMemo(() => {
    return flashcards.filter((card) => {
      const gradeMatch =
        grade === "All Grades" || card.grade === grade;

      const categoryMatch =
        category === "All Subjects" || card.category === category;

      return gradeMatch && categoryMatch;
    });
  }, [grade, category]);

  const currentCard = filteredCards[currentIndex];

  const knownCount = Object.values(progress).filter(
    (status) => status === "known"
  ).length;

  const reviewCount = Object.values(progress).filter(
    (status) => status === "review"
  ).length;

  function changeFilter(
    type: "grade" | "category",
    value: string
  ) {
    if (type === "grade") setGrade(value);
    else setCategory(value);

    setCurrentIndex(0);
    setFlipped(false);
  }

  function saveStatus(status: CardStatus) {
    if (!currentCard) return;

    const updated = {
      ...progress,
      [currentCard.id]: status,
    };

    setProgress(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    goNext();
  }

  function goNext() {
    setFlipped(false);
    setCurrentIndex((previous) =>
      Math.min(previous + 1, filteredCards.length - 1)
    );
  }

  function goPrevious() {
    setFlipped(false);
    setCurrentIndex((previous) => Math.max(previous - 1, 0));
  }

  function resetProgress() {
    if (!window.confirm("Reset all flashcard progress?")) return;

    setProgress({});
    localStorage.removeItem(STORAGE_KEY);
    setCurrentIndex(0);
    setFlipped(false);
  }

  return (
    <div className="flashcards-page">
      <div className="flashcards-heading">
        <div>
          <span className="eyebrow">LEARNLINK LEARNING</span>
          <h1>Interactive Flashcards</h1>
          <p>Learn, remember and practise at your own pace.</p>
        </div>

        <div className="flashcards-heading-icon">
          <BookOpen size={30} />
        </div>
      </div>

      <div className="flashcard-stats">
        <div className="flashcard-stat">
          <span>Total Cards</span>
          <strong>{flashcards.length}</strong>
        </div>

        <div className="flashcard-stat">
          <span>Known</span>
          <strong>{knownCount}</strong>
        </div>

        <div className="flashcard-stat">
          <span>Need Revision</span>
          <strong>{reviewCount}</strong>
        </div>
      </div>

      <div className="flashcard-filters">
        <div>
          <label htmlFor="grade-filter">Select Grade</label>
          <select
            id="grade-filter"
            value={grade}
            onChange={(event) =>
              changeFilter("grade", event.target.value)
            }
          >
            <option>All Grades</option>
            <option>Grade 1</option>
            <option>Grade 2</option>
          </select>
        </div>

        <div>
          <label htmlFor="subject-filter">Select Subject</label>
          <select
            id="subject-filter"
            value={category}
            onChange={(event) =>
              changeFilter("category", event.target.value)
            }
          >
            <option>All Subjects</option>
            <option>Numeracy</option>
            <option>Literacy</option>
          </select>
        </div>

        <button
          className="flashcard-reset"
          onClick={resetProgress}
        >
          <RefreshCw size={16} />
          Reset Progress
        </button>
      </div>

      {currentCard ? (
        <div className="flashcard-learning-area">
          <div className="flashcard-progress-heading">
            <span>
              Card {currentIndex + 1} of {filteredCards.length}
            </span>

            <span>
              {currentCard.grade} · {currentCard.category}
            </span>
          </div>

          <div className="flashcard-progress-track">
            <div
              className="flashcard-progress-fill"
              style={{
                width: `${
                  ((currentIndex + 1) / filteredCards.length) * 100
                }%`,
              }}
            />
          </div>

          <button
            className={`flashcard-card ${flipped ? "flipped" : ""}`}
            onClick={() => setFlipped(!flipped)}
          >
            <span className="flashcard-card-label">
              {flipped ? "ANSWER" : "QUESTION"}
            </span>

            <span className="flashcard-card-content">
              {flipped ? currentCard.answer : currentCard.question}
            </span>

            <span className="flashcard-flip-hint">
              <RotateCcw size={16} />
              Click to {flipped ? "see question" : "reveal answer"}
            </span>
          </button>

          <div className="flashcard-actions">
            <button
              className="flashcard-navigation"
              onClick={goPrevious}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <button
              className="flashcard-review"
              onClick={() => saveStatus("review")}
            >
              <RefreshCw size={17} />
              Need Revision
            </button>

            <button
              className="flashcard-known"
              onClick={() => saveStatus("known")}
            >
              <CheckCircle size={17} />
              I Know This
            </button>

            <button
              className="flashcard-navigation"
              onClick={goNext}
              disabled={currentIndex === filteredCards.length - 1}
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>

          <p className="flashcard-instruction">
            Think about the question first, then click the card to reveal
            the answer.
          </p>
        </div>
      ) : (
        <div className="flashcard-empty">
          No flashcards available for this selection.
        </div>
      )}
    </div>
  );
}

export default Flashcards;