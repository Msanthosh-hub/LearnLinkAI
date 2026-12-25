import { db, type Student } from "../database/db";

// Add a new student
export async function addStudent(
  student: Omit<Student, "id" | "createdAt">
) {
  return await db.students.add({
    ...student,
    createdAt: new Date(),
  });
}

// Get all students
export async function getStudents() {
  return await db.students.orderBy("createdAt").reverse().toArray();
}

// Get student by ID
export async function getStudentById(id: number) {
  return await db.students.get(id);
}

// Update student details
export async function updateStudent(
  id: number,
  changes: Partial<Omit<Student, "id" | "createdAt">>
) {
  return await db.students.update(id, changes);
}

// Delete student
// Delete student and all associated progress records
export async function deleteStudent(id: number) {
  return await db.transaction(
    "rw",
    db.students,
    db.studentLessonProgress,
    async () => {
      await db.studentLessonProgress
        .where("studentId")
        .equals(id)
        .delete();

      await db.students.delete(id);
    }
  );
}

// Count total students
export async function getStudentCount() {
  return await db.students.count();
}