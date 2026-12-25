import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Trash2,
  Pencil,
  X,
} from "lucide-react";

import {
  addStudent,
  getStudents,
  updateStudent,
  deleteStudent,
} from "../service/studentService";

import type { Student } from "../database/db";

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [grade, setGrade] = useState("Grade 1");
  const [motherTongue, setMotherTongue] = useState("Santali");

  const [loading, setLoading] = useState(true);

  async function loadStudents() {
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (error) {
      console.error("Unable to load students:", error);
      alert("Unable to load student records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function resetForm() {
    setName("");
    setGrade("Grade 1");
    setMotherTongue("Santali");
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter student name.");
      return;
    }

    try {
      if (editingId !== null) {
        await updateStudent(editingId, {
          name: name.trim(),
          grade,
          motherTongue,
        });
      } else {
        await addStudent({
          name: name.trim(),
          grade,
          motherTongue,
        });
      }

      resetForm();
      await loadStudents();
    } catch (error) {
      console.error("Student saving error:", error);
      alert("Unable to save student.");
    }
  }

  function handleEdit(student: Student) {
    if (student.id === undefined) return;

    setEditingId(student.id);
    setName(student.name);
    setGrade(student.grade);
    setMotherTongue(student.motherTongue);
    setShowForm(true);
  }

  async function handleDelete(id: number | undefined) {
    if (id === undefined) return;

    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      await deleteStudent(id);
      await loadStudents();
    } catch (error) {
      console.error("Student deletion error:", error);
      alert("Unable to delete student.");
    }
  }

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">
      <span className="eyebrow">LEARNLINK / STUDENTS</span>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        <div>
          <h1>Student Management</h1>
          <p>Manage your students and their learning information.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <UserPlus size={18} />
          Add Student
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Users size={25} />
          <h2>{students.length}</h2>
          <p>Total Students</p>
        </div>
      </div>

      {showForm && (
        <div className="library-card" style={{ marginBottom: "24px" }}>
          <div className="library-card-header">
            <h2>{editingId !== null ? "Edit Student" : "Add New Student"}</h2>

            <button
              className="delete-material-button"
              onClick={resetForm}
              aria-label="Close form"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gap: "16px", marginTop: "20px" }}>
              <label>
                Student Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter student name"
                  required
                  style={{ width: "100%", marginTop: "8px" }}
                />
              </label>

              <label>
                Grade
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  style={{ width: "100%", marginTop: "8px" }}
                >
                  <option>Grade 1</option>
                  <option>Grade 2</option>
                  <option>Grade 3</option>
                  <option>Grade 4</option>
                  <option>Grade 5</option>
                </select>
              </label>

              <label>
                Mother Tongue
                <select
                  value={motherTongue}
                  onChange={(e) => setMotherTongue(e.target.value)}
                  style={{ width: "100%", marginTop: "8px" }}
                >
                  <option>Santali</option>
                  <option>Hindi</option>
                  <option>Other</option>
                </select>
              </label>

              <div style={{ display: "flex", gap: "12px" }}>
                <button type="submit" className="primary-button">
                  {editingId !== null ? "Update Student" : "Save Student"}
                </button>

                <button
                  type="button"
                  className="toolbar-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="library-card">
        <div className="library-card-header">
          <h2>Registered Students</h2>

          <div style={{ position: "relative" }}>
            <Search
              size={17}
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
              }}
            />

            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "35px" }}
            />
          </div>
        </div>

        {loading ? (
          <p>Loading students...</p>
        ) : filteredStudents.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 10px" }}>
            <Users size={40} />
            <h3>No students found</h3>
            <p>Add your first student to get started.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th align="left">Student</th>
                  <th align="left">Grade</th>
                  <th align="left">Mother Tongue</th>
                  <th align="right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.grade}</td>
                    <td>{student.motherTongue}</td>

                    <td align="right">
                      <button
                        className="toolbar-button"
                        onClick={() => handleEdit(student)}
                        aria-label="Edit student"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="delete-material-button"
                        onClick={() => handleDelete(student.id)}
                        aria-label="Delete student"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}