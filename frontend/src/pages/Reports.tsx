import { useEffect, useMemo, useState } from "react";
import {
  Users,
  BookOpen,
  CheckCircle,
  TrendingUp,
  GraduationCap,
} from "lucide-react";

import { getStudents } from "../service/studentService";
import { getStudentProgress } from "../service/studentProgressService";
import { learningOutcomes } from "../database/learningContent";
import type { Student, StudentLessonProgress } from "../database/db";

import "./Reports.css";

export default function Reports() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number | "">("");
  const [progress, setProgress] = useState<StudentLessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [classStats, setClassStats] = useState({
  totalStudents: 0,
  completedActivities: 0,
  averageProgress: 0,
  activeStudents: 0,
});
const [classStudentReports, setClassStudentReports] = useState<
  {
    id: number;
    name: string;
    grade: string;
    completed: number;
    total: number;
    percentage: number;
  }[]
>([]);

  useEffect(() => {
    async function loadStudents() {
      const data = await getStudents();
      setStudents(data);

      if (data.length > 0 && data[0].id !== undefined) {
        setSelectedStudentId(data[0].id);
      } else {
        setLoading(false);
      }
    }

    loadStudents();
  }, []);

  useEffect(() => {
    async function loadProgress() {
      if (selectedStudentId === "") {
        setProgress([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = await getStudentProgress(selectedStudentId);
        setProgress(data);
      } catch (error) {
        console.error("Unable to load student progress:", error);
        setProgress([]);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, [selectedStudentId]);
  
  const selectedStudent = students.find(
    (student) => student.id === selectedStudentId
  );

  const report = useMemo(() => {
  const studentOutcomes = selectedStudent
    ? learningOutcomes.filter(
        (outcome) => outcome.grade === selectedStudent.grade
      )
    : [];

  const totalActivities = studentOutcomes.reduce(
    (total, outcome) => total + outcome.questions.length,
    0
  );

  const completedActivities = studentOutcomes.reduce(
    (total, outcome) => {
      const record = progress.find(
        (item) => item.outcomeId === outcome.id
      );

      const validCompleted = new Set(
        (record?.completedActivities ?? []).filter(
          (index) =>
            Number.isInteger(index) &&
            index >= 0 &&
            index < outcome.questions.length
        )
      );

      return total + validCompleted.size;
    },
    0
  );

  const remainingActivities = Math.max(
    0,
    totalActivities - completedActivities
  );

  const percentage =
    totalActivities === 0
      ? 0
      : Math.round(
          (completedActivities / totalActivities) * 100
        );

  const lessons = studentOutcomes.map((outcome) => {
    const record = progress.find(
      (item) => item.outcomeId === outcome.id
    );

    const completed = new Set(
      (record?.completedActivities ?? []).filter(
        (index) =>
          Number.isInteger(index) &&
          index >= 0 &&
          index < outcome.questions.length
      )
    ).size;

    return {
      ...outcome,
      completed,
      total: outcome.questions.length,
      percentage: Math.round(
        (completed / outcome.questions.length) * 100
      ),
    };
  });

  const subjectProgress = ["Numeracy", "Literacy"].map(
    (category) => {
      const subjectLessons = lessons.filter(
        (lesson) => lesson.category === category
      );

      const total = subjectLessons.reduce(
        (sum, lesson) => sum + lesson.total,
        0
      );

      const completed = subjectLessons.reduce(
        (sum, lesson) => sum + lesson.completed,
        0
      );

      return {
        category,
        completed,
        total,
        percentage:
          total === 0
            ? 0
            : Math.round((completed / total) * 100),
      };
    }
  );

  return {
    totalActivities,
    completedActivities,
    remainingActivities,
    percentage,
    lessons,
    subjectProgress,
  };
}, [progress, selectedStudent]);

  //   // const completedActivities = progress.reduce(
  //   //   (total, record) => total + record.completedActivities.length,
  //   //   0
  //   // );

  //   const remainingActivities = Math.max(
  //     0,
  //     totalActivities - completedActivities
  //   );

  //   const percentage =
  //     totalActivities === 0
  //       ? 0
  //       : Math.round((completedActivities / totalActivities) * 100);

  //   const lessons = learningOutcomes.map((outcome) => {
  //     const record = progress.find(
  //       (item) => item.outcomeId === outcome.id
  //     );

  //     const completed = Math.min(
  //       record?.completedActivities.length ?? 0,
  //       outcome.questions.length
  //     );

  //     return {
  //       ...outcome,
  //       completed,
  //       total: outcome.questions.length,
  //       percentage: Math.round(
  //         (completed / outcome.questions.length) * 100
  //       ),
  //     };
  //   });

  //   const subjectProgress = ["Numeracy", "Literacy"].map((category) => {
  //     const subjectLessons = lessons.filter(
  //       (lesson) => lesson.category === category
  //     );

  //     const total = subjectLessons.reduce(
  //       (sum, lesson) => sum + lesson.total,
  //       0
  //     );

  //     const completed = subjectLessons.reduce(
  //       (sum, lesson) => sum + lesson.completed,
  //       0
  //     );

  //     return {
  //       category,
  //       completed,
  //       total,
  //       percentage: total === 0
  //         ? 0
  //         : Math.round((completed / total) * 100),
  //     };
  //   });

  //   return {
  //     totalActivities,
  //     completedActivities,
  //     remainingActivities,
  //     percentage,
  //     lessons,
  //     subjectProgress,
  //   };
  // }, [progress]);


  useEffect(() => {
  async function loadClassStats() {
    if (students.length === 0) {
      setClassStats({
        totalStudents: 0,
        completedActivities: 0,
        averageProgress: 0,
        activeStudents: 0,
      });
      setClassStudentReports([]);
      return;
    }

    try {
      const allProgress = await Promise.all(
        students.map(async (student) => {
          if (student.id === undefined) return [];
          return await getStudentProgress(student.id);
        })
      );

      // const activitiesPerStudent = learningOutcomes.reduce(
      //   (total, outcome) => total + outcome.questions.length,
      //   0
      // );

      // const studentReports = students.flatMap((student, index) => {
      //   if (student.id === undefined) return [];

      //   const completed = allProgress[index].reduce(
      //     (sum, record) => sum + record.completedActivities.length,
      //     0
      //   );

      //   return [{
      //     id: student.id,
      //     name: student.name,
      //     grade: student.grade,
      //     completed,
      //     total: activitiesPerStudent,
      //     percentage:
      //       activitiesPerStudent === 0
      //         ? 0
      //         : Math.min(
      //             100,
      //             Math.round((completed / activitiesPerStudent) * 100)
      //           ),
      //   }];
      // });

      // setClassStudentReports(studentReports);

      // const completedActivities = studentReports.reduce(
      //   (total, student) => total + student.completed,
      //   0
      // );

      // const activeStudents = studentReports.filter(
      //   (student) => student.completed > 0
      // ).length;

      // const averageProgress =
      //   students.length === 0 || activitiesPerStudent === 0
      //     ? 0
      //     : Math.round(
      //         (completedActivities /
      //           (students.length * activitiesPerStudent)) *
      //           100
      //       );

      // setClassStats({
      //   totalStudents: students.length,
      //   completedActivities,
      //   averageProgress,
      //   activeStudents,
      // });


            const studentReports = students.flatMap((student, index) => {
        if (student.id === undefined) return [];

        // Get learning outcomes for this student's grade
        const gradeOutcomes = learningOutcomes.filter(
          (outcome) => outcome.grade === student.grade
        );

        const total = gradeOutcomes.reduce(
          (sum, outcome) => sum + outcome.questions.length,
          0
        );

        // Count only valid, unique completed activities
        const completed = gradeOutcomes.reduce((sum, outcome) => {
          const record = allProgress[index].find(
            (item) => item.outcomeId === outcome.id
          );

          const validActivities = new Set(
            (record?.completedActivities ?? []).filter(
              (activityIndex) =>
                Number.isInteger(activityIndex) &&
                activityIndex >= 0 &&
                activityIndex < outcome.questions.length
            )
          );

          return sum + validActivities.size;
        }, 0);

        return [{
          id: student.id,
          name: student.name,
          grade: student.grade,
          completed,
          total,
          percentage:
            total === 0
              ? 0
              : Math.round((completed / total) * 100),
        }];
      });

      setClassStudentReports(studentReports);

      const completedActivities = studentReports.reduce(
        (sum, student) => sum + student.completed,
        0
      );

      const activeStudents = studentReports.filter(
        (student) => student.completed > 0
      ).length;

      // Calculate average only for supported grades
      const supportedStudents = studentReports.filter(
        (student) => student.total > 0
      );

      const averageProgress =
        supportedStudents.length === 0
          ? 0
          : Math.round(
              supportedStudents.reduce(
                (sum, student) => sum + student.percentage,
                0
              ) / supportedStudents.length
            );

      setClassStats({
        totalStudents: students.length,
        completedActivities,
        averageProgress,
        activeStudents,
      });
    } catch (error) {
      console.error("Unable to load class statistics:", error);
    }
  }

  loadClassStats();
}, [students]);



  const exportClassReport = () => {
    const headers = [
      "Student Name",
      "Grade",
      "Completed Activities",
      "Total Activities",
      "Progress (%)",
    ];

    const rows = classStudentReports.map((student) => [
      student.name,
      student.grade,
      student.completed,
      student.total,
      student.percentage,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "LearnLink_Class_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="dashboard reports-page">
      <span className="eyebrow">LEARNLINK · ANALYTICS</span>

      <h1>Student Learning Reports</h1>

      <p className="reports-subtitle">
        Monitor individual learning progress and identify areas
        that need attention.
      </p>

      <section className="reports-selector">
        <div>
          <label htmlFor="report-student">Select Student</label>

          <select
            id="report-student"
            value={selectedStudentId}
            onChange={(event) =>
              setSelectedStudentId(
                event.target.value === ""
                  ? ""
                  : Number(event.target.value)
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

        {selectedStudent && (
          <div className="reports-student-info">
            <GraduationCap size={20} />
            <span>
              {selectedStudent.motherTongue}
            </span>
          </div>
        )}
      </section>

            <section className="reports-section">
        <h2>Class Overview</h2>
        <button
  className="export-report-btn"
  onClick={exportClassReport}
  disabled={classStudentReports.length === 0}
>
  Export CSV
</button>

        <section className="reports-summary">
          <div className="report-card">
            <Users size={23} />
            <span>Total Students</span>
            <h2>{classStats.totalStudents}</h2>
          </div>

          <div className="report-card">
            <CheckCircle size={23} />
            <span>Activities Completed</span>
            <h2>{classStats.completedActivities}</h2>
          </div>

          <div className="report-card">
            <TrendingUp size={23} />
            <span>Average Class Progress</span>
            <h2>{classStats.averageProgress}%</h2>
          </div>

          <div className="report-card">
            <GraduationCap size={23} />
            <span>Students Started Learning</span>
            <h2>{classStats.activeStudents}</h2>
          </div>
                </section>

        <div className="class-performance">
          <h3>Student-wise Performance</h3>

          {classStudentReports.length === 0 ? (
            <p>No student records available.</p>
          ) : (
            <div className="table-container">
              <table className="performance-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Grade</th>
                    <th>Completed Activities</th>
                    <th>Progress</th>
                  </tr>
                </thead>

                <tbody>
                  {classStudentReports.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.grade}</td>
                      <td>
  {student.total === 0
    ? "Curriculum unavailable"
    : `${student.completed} / ${student.total}`}
</td>
                      <td>
                        <div className="progress-cell">
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${student.percentage}%` }}
                            />
                          </div>
                          <span>
  {student.total === 0 ? "N/A" : `${student.percentage}%`}
</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {loading ? (
        <p className="reports-empty">Loading student report...</p>
      ) : students.length === 0 ? (
        <div className="reports-empty">
          <Users size={32} />
          <h3>No students registered</h3>
          <p>Add students in Student Management to view reports.</p>
        </div>
      ) : selectedStudentId === "" ? (
        <div className="reports-empty">
          <Users size={32} />
          <h3>Select a student</h3>
          <p>Choose a student to view their learning report.</p>
        </div>
      ) : (
        <>
          <section className="reports-summary">
            <div className="report-card">
              <BookOpen size={23} />
              <span>Total Activities</span>
              <h2>{report.totalActivities}</h2>
            </div>

            <div className="report-card">
              <CheckCircle size={23} />
              <span>Completed Activities</span>
              <h2>{report.completedActivities}</h2>
            </div>

            <div className="report-card">
              <TrendingUp size={23} />
              <span>Overall Progress</span>
              <h2>{report.percentage}%</h2>
            </div>

            <div className="report-card">
              <Users size={23} />
              <span>Remaining Activities</span>
              <h2>{report.remainingActivities}</h2>
            </div>
          </section>

          <section className="reports-section">
            <h2>Subject-wise Progress</h2>

            <div className="subject-progress-grid">
              {report.subjectProgress.map((subject) => (
                <div
                  className="subject-progress-card"
                  key={subject.category}
                >
                  <div className="progress-heading">
                    <h3>{subject.category}</h3>
                    <strong>{subject.percentage}%</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${subject.percentage}%` }}
                    />
                  </div>

                  <p>
                    {subject.completed} of {subject.total} activities
                    completed
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="reports-section">
            <h2>Lesson-wise Progress</h2>

            <div className="lesson-report-list">
              {report.lessons.map((lesson) => (
                <div className="lesson-report-card" key={lesson.id}>
                  <div className="lesson-report-heading">
                    <div>
                      <h3>{lesson.title}</h3>
                      <p>
                        {lesson.grade} · {lesson.category}
                      </p>
                    </div>

                    <strong>{lesson.percentage}%</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${lesson.percentage}%` }}
                    />
                  </div>

                  <p className="lesson-report-count">
                    {lesson.completed} of {lesson.total} activities
                    completed
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}