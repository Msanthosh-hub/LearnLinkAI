export interface LearningOutcome {
  id: string;
  category: "Numeracy" | "Literacy";
  grade: "Grade 1" | "Grade 2";
  title: string;
  description: string;
  questions: string[];
}

export const learningOutcomes: LearningOutcome[] = [
  {
    id: "N-1.1",
    category: "Numeracy",
    grade: "Grade 1",
    title: "Counting Numbers 1–10",
    description: "Counts objects 1–10 and recognizes number names.",
    questions: [
      "Count the objects.",
      "Write numbers from 1 to 10.",
      "Match numbers with quantities.",
    ],
  },
  {
    id: "L-1.2",
    category: "Literacy",
    grade: "Grade 1",
    title: "Identifying Colours",
    description: "Identifies common colours and describes objects.",
    questions: [
      "Name five colours.",
      "Identify the colour of the sun.",
      "Match objects with colours.",
    ],
  },
  {
    id: "L-1.4",
    category: "Literacy",
    grade: "Grade 1",
    title: "Familiar Animals",
    description: "Recognizes familiar animals and their sounds.",
    questions: [
      "Name five animals.",
      "Identify domestic animals.",
      "Match animals with their sounds.",
    ],
  },
  {
    id: "L-2.1",
    category: "Literacy",
    grade: "Grade 2",
    title: "Family and Home",
    description: "Talks about family, home and school.",
    questions: [
      "Describe your family.",
      "Name five things in your home.",
      "Write about your school.",
    ],
  },
  {
    id: "L-2.3",
    category: "Literacy",
    grade: "Grade 2",
    title: "Nature and Environment",
    description: "Describes nature and surroundings.",
    questions: [
      "Name five plants.",
      "Describe the weather.",
      "Why should we protect trees?",
    ],
  },
  {
    id: "N-2.1",
    category: "Numeracy",
    grade: "Grade 2",
    title: "Addition Basics",
    description: "Performs simple addition using objects.",
    questions: [
      "2 + 3 = ?",
      "4 + 5 = ?",
      "6 + 2 = ?",
    ],
  },
];