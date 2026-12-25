import { useState } from "react";
import { getLearningPreferences } from "../service/learningPreferenceService";
import {
  FileText,
  Grid2X2,
  RefreshCw,
  Printer,
  Save,
  BookOpen,
  ChevronRight,
} from "lucide-react";

import { saveMaterial } from "../service/materialService";

import {
  learningOutcomes,
  type LearningOutcome,
} from "../database/learningContent";

// const outcomes = [
//   {
//     id: "N-1.1",
//     category: "Numeracy",
//     grade: "Grade 1",
//     title: "Counting Numbers 1–10",
//     description: "Counts objects 1–10 and recognizes number names.",
//     questions: [
//       "Count the objects.",
//       "Write numbers from 1 to 10.",
//       "Match numbers with quantities.",
//     ],
//   },
//   {
//     id: "L-1.2",
//     category: "Literacy",
//     grade: "Grade 1",
//     title: "Identifying Colours",
//     description: "Identifies common colours and describes objects.",
//     questions: [
//       "Name five colours.",
//       "Identify the colour of the sun.",
//       "Match objects with colours.",
//     ],
//   },
//   {
//     id: "L-1.4",
//     category: "Literacy",
//     grade: "Grade 1",
//     title: "Familiar Animals",
//     description: "Recognizes familiar animals and their sounds.",
//     questions: [
//       "Name five animals.",
//       "Identify domestic animals.",
//       "Match animals with their sounds.",
//     ],
//   },
//   {
//     id: "L-2.1",
//     category: "Literacy",
//     grade: "Grade 2",
//     title: "Family and Home",
//     description: "Talks about family, home and school.",
//     questions: [
//       "Describe your family.",
//       "Name five things in your home.",
//       "Write about your school.",
//     ],
//   },
//   {
//     id: "L-2.3",
//     category: "Literacy",
//     grade: "Grade 2",
//     title: "Nature and Environment",
//     description: "Describes nature and surroundings.",
//     questions: [
//       "Name five plants.",
//       "Describe the weather.",
//       "Why should we protect trees?",
//     ],
//   },
//   {
//     id: "N-2.1",
//     category: "Numeracy",
//     grade: "Grade 2",
//     title: "Addition Basics",
//     description: "Performs simple addition using objects.",
//     questions: [
//       "2 + 3 = ?",
//       "4 + 5 = ?",
//       "6 + 2 = ?",
//     ],
//   },
// ];

export default function Worksheets() {
  const [selected, setSelected] = useState<LearningOutcome>(
  learningOutcomes[0]
);
  const [activeTab, setActiveTab] = useState<
    "worksheet" | "flashcard"
  >("worksheet");

 const [grade, setGrade] = useState<string>(
  () => getLearningPreferences().defaultGrade
);
const [subject, setSubject] = useState(() => {
  const category = getLearningPreferences().defaultCategory;

  return category === "All Categories" ? "All" : category;
});

const [saving, setSaving] = useState(false);

  const filtered = learningOutcomes.filter((item) => {
    return (
      (grade === "All" || item.grade === grade) &&
      (subject === "All" || item.category === subject)
    );
  });

  // Save material to IndexedDB
  const handleSave = async () => {
    try {
      setSaving(true);

      await saveMaterial({
        outcomeId: selected.id,
        title: selected.title,
        type: activeTab,
        content: selected.questions,
        createdAt: new Date(),
      });

      alert("Learning material saved successfully!");

    } catch (error) {
      console.error("Save failed:", error);
      alert("Unable to save learning material.");

    } finally {
      setSaving(false);
    }
  };

  // Print worksheet or flashcards
  const handlePrint = () => {
    window.print();
  };

  // Reset selected outcome
  const handleReset = () => {
    setGrade("All");
    setSubject("All");
   setSelected(learningOutcomes[0]);
    setActiveTab("worksheet");
  };

  return (
    <div className="worksheet-page">

      {/* Header */}

      <header className="worksheet-header">

        <div>
          <span className="eyebrow">
            WORKSHEET & FLASHCARD GENERATOR
          </span>

          <h1>Learning Materials</h1>

          <p>
            Choose a learning outcome and create bilingual
            classroom materials.
          </p>
        </div>

        <div className="worksheet-badge">
          <BookOpen size={19} />
          NIPUN Bharat
        </div>

      </header>

      {/* Filters */}

      <div className="filter-bar">

        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        >
          <option value="All">All Grades</option>
          <option value="Grade 1">Grade 1</option>
          <option value="Grade 2">Grade 2</option>
        </select>

        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        >
          <option value="All">All Subjects</option>
          <option value="Numeracy">Numeracy</option>
          <option value="Literacy">Literacy</option>
        </select>

        <span>{filtered.length} learning outcomes</span>

      </div>

      {/* Learning Outcomes */}

      <section className="outcome-grid">

        {filtered.map((item) => (

          <button
            key={item.id}
            className={`outcome-card ${
              selected.id === item.id ? "selected" : ""
            }`}
            onClick={() => setSelected(item)}
          >

            <div className="outcome-meta">
              <span>
                {item.id} · {item.category}
              </span>

              <span>{item.grade}</span>
            </div>

            <h3>{item.title}</h3>

            <p>{item.description}</p>

            <div className="outcome-link">
              Select outcome
              <ChevronRight size={16} />
            </div>

          </button>

        ))}

      </section>

      {filtered.length === 0 && (
        <p>No learning outcomes found.</p>
      )}

      {/* Material Toolbar */}

      <div className="material-toolbar">

        <div className="material-tabs">

          <button
            className={
              activeTab === "worksheet" ? "tab-active" : ""
            }
            onClick={() => setActiveTab("worksheet")}
          >
            <FileText size={17} />
            Worksheet
          </button>

          <button
            className={
              activeTab === "flashcard" ? "tab-active" : ""
            }
            onClick={() => setActiveTab("flashcard")}
          >
            <Grid2X2 size={17} />
            Flashcards
          </button>

        </div>

        <button
          className="toolbar-button"
          onClick={handleReset}
        >
          <RefreshCw size={17} />
          Reset
        </button>

        <div className="toolbar-right">

          <button
            className="toolbar-button"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save"}
          </button>

          <button
            className="print-button"
            onClick={handlePrint}
          >
            <Printer size={17} />
            Print / PDF
          </button>

        </div>

      </div>

      {/* Worksheet Preview */}

      <section
        className="worksheet-preview"
        id="print-area"
      >

        <div className="preview-top-border" />

        <div className="preview-content">

          <div className="preview-heading">

            <div>

              <span className="eyebrow">
                LEARNLINK · NIPUN LEARNING MATERIAL
              </span>

              <h2>{selected.title}</h2>

              <p>{selected.description}</p>

            </div>

            <div className="grade-badge">
              {selected.id}
              <br />
              {selected.grade}
            </div>

          </div>

          <div className="student-details">

            <span>Name: __________________</span>

            <span>Date: __________________</span>

          </div>

          {/* Worksheet */}

          {activeTab === "worksheet" ? (

            <div className="question-section">

              <h3>Learning Activities</h3>

              {selected.questions.map((question, index) => (

                <div
                  className="question-card"
                  key={index}
                >

                  <strong>
                    {index + 1}. {question}
                  </strong>

                  <div className="answer-space">
                    __________________________________________
                  </div>

                </div>

              ))}

            </div>

          ) : (

            /* Flashcards */

            <div className="flashcard-preview">

              {selected.questions.map((question, index) => (

                <div
                  className="flashcard"
                  key={index}
                >

                  <span>
                    FLASHCARD {index + 1}
                  </span>

                  <h3>{question}</h3>

                  <p>Think · Learn · Practice</p>

                </div>

              ))}

            </div>

          )}

          <div className="preview-footer">
            LEARNLINK · LEARNING THROUGH MOTHER TONGUE
          </div>

        </div>

      </section>

    </div>
  );
}