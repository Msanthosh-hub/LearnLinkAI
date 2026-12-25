import { useEffect, useState } from "react";

import {
  BookOpen,
  GraduationCap,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";

import { getStudents } from "../service/studentService";
import type { Student } from "../database/db";

import "./Lessons.css";

import {
  learningOutcomes,
  type LearningOutcome,
} from "../database/learningContent";
import {
  getLessonProgress,
  getAllLessonProgress,
  saveLessonProgress,
} from "../service/lessonProgressService";
import {
  getStudentProgress,
  getStudentLessonProgress,
  saveStudentLessonProgress,
} from "../service/studentProgressService";

export default function Lessons() {
  const [grade, setGrade] = useState("All");
  const [subject, setSubject] = useState("All");
  const [students, setStudents] = useState<Student[]>([]);
const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
useEffect(() => {
  async function loadStudents() {
    try {
      const savedStudents = await getStudents();
      setStudents(savedStudents);
    } catch (error) {
      console.error("Unable to load students:", error);
    }
  }

  loadStudents();
}, []);

  const [selectedLesson, setSelectedLesson] =
    useState<LearningOutcome | null>(null);

  const [completedActivities, setCompletedActivities] =
    useState<number[]>([]);

    const [progressByLesson, setProgressByLesson] =
  useState<Record<string, number[]>>({});
  useEffect(() => {
  async function loadAllProgress() {
    try {
      const savedProgress =
        selectedStudentId === ""
          ? await getAllLessonProgress()
          : await getStudentProgress(selectedStudentId);

      const progressMap: Record<string, number[]> = {};

      savedProgress.forEach((item) => {
        progressMap[item.outcomeId] = item.completedActivities;
      });

      setProgressByLesson(progressMap);
    } catch (error) {
      console.error("Unable to load lesson progress:", error);
    }
  }

  loadAllProgress();
}, [selectedStudentId]);

  const [loadingProgress, setLoadingProgress] = useState(false);

  // Load previously saved progress whenever a lesson opens
useEffect(() => {
  if (!selectedLesson) return;

  let cancelled = false;

  async function loadProgress() {
    setLoadingProgress(true);

    try {
      const progress =
        selectedStudentId === ""
          ? await getLessonProgress(selectedLesson!.id)
          : await getStudentLessonProgress(
              selectedStudentId,
              selectedLesson!.id
            );

      if (!cancelled) {
        setCompletedActivities(
          progress?.completedActivities ?? []
        );
      }
    } catch (error) {
      console.error("Unable to load lesson progress:", error);
    } finally {
      if (!cancelled) {
        setLoadingProgress(false);
      }
    }
  }

  loadProgress();

  return () => {
    cancelled = true;
  };
}, [selectedLesson, selectedStudentId]);

  const filteredLessons = learningOutcomes.filter((lesson) => {
    return (
      (grade === "All" || lesson.grade === grade) &&
      (subject === "All" || lesson.category === subject)
    );
  });

  // Save activity completion to IndexedDB
const toggleActivity = async (index: number) => {
  if (!selectedLesson) return;

  const updatedActivities = completedActivities.includes(index)
    ? completedActivities.filter((item) => item !== index)
    : [...completedActivities, index];

  setCompletedActivities(updatedActivities);

  setProgressByLesson((previous) => ({
    ...previous,
    [selectedLesson.id]: updatedActivities,
  }));

  try {
    if (selectedStudentId === "") {
      await saveLessonProgress(
        selectedLesson.id,
        updatedActivities
      );
    } else {
      await saveStudentLessonProgress(
        selectedStudentId,
        selectedLesson.id,
        updatedActivities
      );
    }
  } catch (error) {
    console.error("Unable to save lesson progress:", error);
  }
};
  const openLesson = (lesson: LearningOutcome) => {
    setCompletedActivities([]);
    setSelectedLesson(lesson);
  };

  if (selectedLesson) {
    const totalActivities = selectedLesson.questions.length;

    const progressPercentage =
      totalActivities === 0
        ? 0
        : (completedActivities.length / totalActivities) * 100;

    return (
      <div className="lessons-page">
        <button
          className="lesson-back-button"
          onClick={() => setSelectedLesson(null)}
        >
          <ArrowLeft size={18} />
          Back to lessons
        </button>

        <section className="lesson-detail-card">
          <span className="lesson-eyebrow">
            {selectedLesson.id} · {selectedLesson.grade}
          </span>

          <h1>{selectedLesson.title}</h1>

          <p className="lesson-description">
            {selectedLesson.description}
          </p>

          <div className="lesson-objective">
            <Lightbulb size={22} />

            <div>
              <h3>What will you learn?</h3>
              <p>{selectedLesson.description}</p>
            </div>
          </div>

          <h2>Practice Activities</h2>

          <p>Complete the activities below as you learn.</p>

          {loadingProgress ? (
            <p>Loading your saved progress...</p>
          ) : (
            <div className="lesson-activities">
              {selectedLesson.questions.map((activity, index) => {
                const completed =
                  completedActivities.includes(index);

                return (
                  <button
                    key={index}
                    className={`lesson-activity ${
                      completed ? "activity-completed" : ""
                    }`}
                    onClick={() => toggleActivity(index)}
                  >
                    <span className="activity-number">
                      {completed ? (
                        <CheckCircle2 size={21} />
                      ) : (
                        index + 1
                      )}
                    </span>

                    <span>{activity}</span>

                    <span className="activity-status">
                      {completed ? "Completed" : "Mark complete"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="lesson-progress">
            <div>
              <strong>Learning progress</strong>

              <span>
                {completedActivities.length} of{" "}
                {totalActivities} completed
              </span>
            </div>

            <div className="lesson-progress-track">
              <div
                className="lesson-progress-fill"
                style={{
                  width: `${progressPercentage}%`,
                }}
              />
            </div>

            {progressPercentage === 100 && (
              <p>
                <CheckCircle2 size={17} />
                Congratulations! You completed this lesson.
              </p>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="lessons-page">
      <header className="lessons-header">
        <div>
          <span className="lesson-eyebrow">
            LEARNLINK · LEARNING CENTRE
          </span>

          <h1>Explore Lessons</h1>

          <p>
            Discover new topics, learn step by step and
            practise your knowledge.
          </p>
        </div>

        <div className="lessons-header-badge">
          <GraduationCap size={23} />
          Student Learning
        </div>
      </header>

      <section className="lesson-filter-panel">
        <div>
  <label htmlFor="lesson-student">Select Student</label>

  <select
    id="lesson-student"
    value={selectedStudentId}
    onChange={(event) =>
      setSelectedStudentId(
        event.target.value === "" ? "" : Number(event.target.value)
      )
    }
  >
    <option value="">Select a student</option>

    {students.map((student) => (
      <option key={student.id} value={student.id}>
        {student.name} — {student.grade}
      </option>
    ))}
  </select>
</div>
        <div>
          <label htmlFor="lesson-grade">Select Grade</label>

          <select
            id="lesson-grade"
            value={grade}
            onChange={(event) => setGrade(event.target.value)}
          >
            <option value="All">All Grades</option>
            <option value="Grade 1">Grade 1</option>
            <option value="Grade 2">Grade 2</option>
          </select>
        </div>

        <div>
          <label htmlFor="lesson-subject">Select Subject</label>

          <select
            id="lesson-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          >
            <option value="All">All Subjects</option>
            <option value="Numeracy">Numeracy</option>
            <option value="Literacy">Literacy</option>
          </select>
        </div>

        <span>{filteredLessons.length} lessons available</span>
      </section>

      <section className="lesson-grid">
        {filteredLessons.map((lesson) => (
          <article className="lesson-card" key={lesson.id}>
            <div className="lesson-card-top">
              <span>{lesson.category}</span>
              <span>{lesson.grade}</span>
            </div>

            <div className="lesson-icon">
              <BookOpen size={25} />
            </div>

            <span className="lesson-id">{lesson.id}</span>

            <h2>{lesson.title}</h2>

            <p>{lesson.description}</p>

            {(() => {
  const completed =
    progressByLesson[lesson.id]?.length ?? 0;

  const total = lesson.questions.length;

  const percentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  const status =
    percentage === 100
      ? "Completed"
      : percentage > 0
      ? "In Progress"
      : "Not Started";

  return (
    <div className="lesson-card-progress">
      <div className="lesson-card-progress-info">
        <span>{status}</span>
        <span>{percentage}%</span>
      </div>

      <div className="lesson-card-progress-track">
        <div
          className="lesson-card-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <small>
        {completed} of {total} activities completed
      </small>
    </div>
  );
})()}

            <div className="lesson-card-footer">
              <span>
                {lesson.questions.length} activities
              </span>

              <button onClick={() => openLesson(lesson)}>
                Start lesson
                <ChevronRight size={17} />
              </button>
            </div>
          </article>
        ))}
      </section>

      {filteredLessons.length === 0 && (
        <div className="lessons-empty">
          No lessons available for this selection.
        </div>
      )}
    </div>
  );
}