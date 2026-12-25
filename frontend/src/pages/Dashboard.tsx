import { useEffect, useState } from "react";

import {
  
  BookOpen,
  Languages,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Clock,
  TrendingUp,
} from "lucide-react";

import { learningOutcomes } from "../database/learningContent";

import { getStudents } from "../service/studentService";
import { getStudentProgress } from "../service/studentProgressService";

import { getAllLessonProgress } from "../service/lessonProgressService";

import type { LessonProgress } from "../database/db";

export default function Dashboard() {
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);

 const [studentEngagement, setStudentEngagement] = useState({
  totalStudents: 0,
  activeStudents: 0,
  notStarted: 0,
  averageProgress: 0,
  studentReports: [] as {
    id: number;
    name: string;
    grade: string;
    completed: number;
    total: number;
    percentage: number;
  }[],
});

  useEffect(() => {
    async function loadProgress() {
      try {
        const savedProgress = await getAllLessonProgress();
        setProgress(savedProgress);
      } catch (error) {
        console.error("Unable to load dashboard progress:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);


  useEffect(() => {
  async function loadStudentEngagement() {
    try {
      const students = await getStudents();

      // const totalActivities = learningOutcomes.reduce(
      //   (total, lesson) => total + lesson.questions.length,
      //   0
      // );

      // const allProgress = await Promise.all(
      //   students.map(async (student) => {
      //     if (student.id === undefined) return [];

      //     return await getStudentProgress(student.id);
      //   })
      // );

      //       const studentReports = students.flatMap((student, index) => {
      //   if (student.id === undefined) return [];

      //   const completed = allProgress[index].reduce(
      //     (total, record) =>
      //       total + record.completedActivities.length,
      //     0
      //   );

      //   return [
      //     {
      //       id: student.id,
      //       name: student.name,
      //       grade: student.grade,
      //       completed,
      //       total: totalActivities,
      //       percentage:
      //         totalActivities === 0
      //           ? 0
      //           : Math.min(
      //               100,
      //               Math.round((completed / totalActivities) * 100)
      //             ),
      //     },
      //   ];
      // });

      // const activeStudents = studentReports.filter(
      //   (student) => student.completed > 0
      // ).length;

      // const totalCompleted = studentReports.reduce(
      //   (total, student) => total + student.completed,
      //   0
      // );

      // setStudentEngagement({
      //   totalStudents: students.length,
      //   activeStudents,
      //   notStarted: students.length - activeStudents,
      //   averageProgress:
      //     studentReports.length === 0
      //       ? 0
      //       : Math.round(
      //           (totalCompleted /
      //             (studentReports.length * totalActivities)) *
      //             100
      //         ),
      //   studentReports,
      // });
           const allProgress = await Promise.all(
        students.map(async (student) => {
          if (student.id === undefined) return [];

          return await getStudentProgress(student.id);
        })
      );

      const studentReports = students.flatMap((student, index) => {
        if (student.id === undefined) return [];

        const gradeOutcomes = learningOutcomes.filter(
          (outcome) => outcome.grade === student.grade
        );

        const total = gradeOutcomes.reduce(
          (sum, outcome) => sum + outcome.questions.length,
          0
        );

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

        return [
          {
            id: student.id,
            name: student.name,
            grade: student.grade,
            completed,
            total,
            percentage:
              total === 0
                ? 0
                : Math.round((completed / total) * 100),
          },
        ];
      });

      const supportedStudents = studentReports.filter(
        (student) => student.total > 0
      );

      const activeStudents = supportedStudents.filter(
        (student) => student.completed > 0
      ).length;

      // const totalCompleted = supportedStudents.reduce(
      //   (sum, student) => sum + student.completed,
      //   0
      // );

      const averageProgress =
        supportedStudents.length === 0
          ? 0
          : Math.round(
              supportedStudents.reduce(
                (sum, student) => sum + student.percentage,
                0
              ) / supportedStudents.length
            );

      setStudentEngagement({
        totalStudents: students.length,
        activeStudents,
        notStarted: students.length - activeStudents,
        averageProgress,
        studentReports,
      });
    } catch (error) {
      console.error("Unable to load student engagement:", error);
    }
  }

  loadStudentEngagement();
}, []);
  const totalLessons = learningOutcomes.length;

  const totalActivities = learningOutcomes.reduce(
    (total, lesson) => total + lesson.questions.length,
    0
  );

  const completedActivities = progress.reduce(
    (total, item) => total + item.completedActivities.length,
    0
  );

  const completedLessons = learningOutcomes.filter((lesson) => {
    const saved = progress.find(
      (item) => item.outcomeId === lesson.id
    );

    return (
      saved &&
      saved.completedActivities.length >= lesson.questions.length
    );
  }).length;

  const inProgressLessons = learningOutcomes.filter((lesson) => {
    const saved = progress.find(
      (item) => item.outcomeId === lesson.id
    );

    return (
      saved &&
      saved.completedActivities.length > 0 &&
      saved.completedActivities.length < lesson.questions.length
    );
  }).length;

  const overallPercentage =
    totalActivities === 0
      ? 0
      : Math.round(
          (completedActivities / totalActivities) * 100
        );

  const stats = [
    {
      title: "Available Lessons",
      value: totalLessons,
      icon: BookOpen,
    },
    {
      title: "Completed Lessons",
      value: completedLessons,
      icon: CheckCircle2,
    },
    {
      title: "In Progress",
      value: inProgressLessons,
      icon: Clock,
    },
    {
      title: "Activities Completed",
      value: loading
        ? "..."
        : `${completedActivities}/${totalActivities}`,
      icon: GraduationCap,
    },
  ];

  const subjects = ["Literacy", "Numeracy"];

  const recentActivity = [...progress]
    .filter((item) => item.completedActivities.length > 0)
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() -
        new Date(a.completedAt).getTime()
    )
    .slice(0, 5);

  return (
    <div className="dashboard">

      {/* Welcome Section */}

      <div className="welcome-section">
        <div>
          <span className="eyebrow">
            LEARNLINK · TEACHER PORTAL
          </span>

          <h1>Welcome to LearnLink!</h1>

          <p>
            Empowering every child to learn in their mother tongue.
          </p>
        </div>

        <div className="language-badge">
          <Languages size={18} />
          Hindi ↔ Santali
        </div>
      </div>

      {/* Statistics */}

      <section className="stats-grid">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-icon">
                <Icon size={22} />
              </div>

              <p>{stat.title}</p>

              <h2>
                {loading &&
                stat.title !== "Available Lessons" &&
                stat.title !== "Activities Completed"
                  ? "..."
                  : stat.value}
              </h2>
            </div>
          );
        })}

      </section>


      {/* Student Engagement */}

      <section className="student-engagement-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CLASSROOM INSIGHTS</span>
            <h2>Student Engagement</h2>
          </div>
        </div>

        <div className="student-engagement-grid">
          <div className="engagement-card">
            <GraduationCap size={24} />
            <p>Total Students</p>
            <h3>
              {loading ? "..." : studentEngagement.totalStudents}
            </h3>
          </div>

          <div className="engagement-card">
            <CheckCircle2 size={24} />
            <p>Active Students</p>
            <h3>
              {studentEngagement.activeStudents}
            </h3>
          </div>

          <div className="engagement-card">
            <Clock size={24} />
            <p>Not Started</p>
            <h3>
              {studentEngagement.notStarted}
            </h3>
          </div>

          <div className="engagement-card">
            <TrendingUp size={24} />
            <p>Average Student Progress</p>
            <h3>
              {studentEngagement.averageProgress}%
            </h3>
          </div>
                </div>

        {/* Student-wise Performance */}

        <div className="student-performance-section">
          <h3>Student-wise Performance</h3>

          {studentEngagement.studentReports.length === 0 ? (
            <p>No student records available.</p>
          ) : (
            <div className="student-performance-list">
              {studentEngagement.studentReports.map((student) => (
                <div className="student-performance-card" key={student.id}>
                  <div className="student-performance-info">
                    <div>
                      <h4>{student.name}</h4>
                      <span>{student.grade}</span>
                    </div>

                  <strong>
  {student.total === 0 ? "N/A" : `${student.percentage}%`}
</strong>
                  </div>

                  <div className="dashboard-progress-track">
                    <div
                      className="dashboard-progress-fill"
                      style={{ width: `${student.percentage}%` }}
                    />
                  </div>

                  <p>
  {student.total === 0
    ? "Curriculum unavailable"
    : `${student.completed} / ${student.total} activities completed`}
</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Overall Progress */}

      <section className="dashboard-progress-section">

        <div className="section-heading">
          <div>
            <span className="eyebrow">
              YOUR LEARNING JOURNEY
            </span>

            <h2>Overall Learning Progress</h2>
          </div>

          <TrendingUp size={25} />
        </div>

        <div className="dashboard-progress-card">

          <div className="dashboard-progress-info">
            <div>
              <h3>{overallPercentage}%</h3>

              <p>
                Overall activities completed
              </p>
            </div>

            <GraduationCap size={35} />
          </div>

          <div className="dashboard-progress-track">
            <div
              className="dashboard-progress-fill"
              style={{
                width: `${loading ? 0 : overallPercentage}%`,
              }}
            />
          </div>

          <div className="dashboard-progress-footer">
            <span>
              {completedActivities} activities completed
            </span>

            <span>
              {totalActivities} total activities
            </span>
          </div>

        </div>

      </section>

      {/* Subject Progress */}

      <section className="dashboard-subject-section">

        <div className="section-heading">
          <div>
            <span className="eyebrow">
              SUBJECT PERFORMANCE
            </span>

            <h2>Learning by Subject</h2>
          </div>
        </div>

        <div className="dashboard-subject-grid">

          {subjects.map((subject) => {
            const subjectLessons = learningOutcomes.filter(
              (lesson) => lesson.category === subject
            );

            const subjectTotal = subjectLessons.reduce(
              (total, lesson) =>
                total + lesson.questions.length,
              0
            );

            const subjectCompleted = subjectLessons.reduce(
              (total, lesson) => {
                const saved = progress.find(
                  (item) => item.outcomeId === lesson.id
                );

                return (
                  total +
                  (saved?.completedActivities.length ?? 0)
                );
              },
              0
            );

            const percentage =
              subjectTotal === 0
                ? 0
                : Math.round(
                    (subjectCompleted / subjectTotal) * 100
                  );

            return (
              <div
                className="dashboard-subject-card"
                key={subject}
              >
                <h3>{subject}</h3>

                <div className="subject-progress-info">
                  <span>
                    {subjectCompleted}/{subjectTotal} activities
                  </span>

                  <strong>{loading ? "..." : `${percentage}%`}</strong>
                </div>

                <div className="dashboard-progress-track">
                  <div
                    className="dashboard-subject-fill"
                    style={{
                      width: `${loading ? 0 : percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}

        </div>

      </section>

      {/* Recent Activity */}

      <section className="dashboard-recent-section">

        <div className="section-heading">
          <div>
            <span className="eyebrow">
              LEARNING HISTORY
            </span>

            <h2>Recent Learning Activity</h2>
          </div>
        </div>

        <div className="dashboard-recent-card">

          {loading ? (
            <p>Loading learning activity...</p>
          ) : recentActivity.length === 0 ? (
            <p>
              No learning activity yet. Start a lesson to see
              your progress here.
            </p>
          ) : (
            recentActivity.map((item) => {
              const lesson = learningOutcomes.find(
                (outcome) => outcome.id === item.outcomeId
              );

              if (!lesson) return null;

              return (
                <div
                  className="dashboard-recent-item"
                  key={item.outcomeId}
                >
                  <div className="dashboard-recent-icon">
                    <BookOpen size={20} />
                  </div>

                  <div>
                    <h4>{lesson.title}</h4>

                    <p>
                      {item.completedActivities.length} of{" "}
                      {lesson.questions.length} activities completed
                    </p>
                  </div>

                  <span>
                    {new Date(
                      item.completedAt
                    ).toLocaleDateString()}
                  </span>
                </div>
              );
            })
          )}

        </div>

      </section>

      {/* Quick Access */}

      <section className="section-heading">
        <div>
          <span className="eyebrow">QUICK ACCESS</span>
          <h2>Classroom Activities</h2>
        </div>
      </section>

      <section className="activity-grid">

        <div className="activity-card">
          <Languages size={28} />

          <h3>Voice Translation</h3>

          <p>
            Bridge the communication gap between teachers and students.
          </p>

          <a href="/voice">
            Explore <ArrowRight size={16} />
          </a>
        </div>

        <div className="activity-card">
          <BookOpen size={28} />

          <h3>Learning Materials</h3>

          <p>
            Explore bilingual lessons and educational resources.
          </p>

          <a href="/library">
            Explore <ArrowRight size={16} />
          </a>
        </div>

        <div className="activity-card">
          <GraduationCap size={28} />

          <h3>Worksheets</h3>

          <p>
            Create curriculum-aligned bilingual worksheets.
          </p>

          <a href="/worksheets">
            Explore <ArrowRight size={16} />
          </a>
        </div>

      </section>

    </div>
  );
}