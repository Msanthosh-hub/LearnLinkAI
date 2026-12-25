export interface Flashcard {
  id: string;
  outcomeId: string;
  category: "Numeracy" | "Literacy";
  grade: "Grade 1" | "Grade 2";
  question: string;
  answer: string;
}

export const flashcards: Flashcard[] = [
  // Grade 1 - Counting
  {
    id: "FC-001",
    outcomeId: "N-1.1",
    category: "Numeracy",
    grade: "Grade 1",
    question: "What number comes after 5?",
    answer: "6",
  },
  {
    id: "FC-002",
    outcomeId: "N-1.1",
    category: "Numeracy",
    grade: "Grade 1",
    question: "What number comes before 8?",
    answer: "7",
  },
  {
    id: "FC-003",
    outcomeId: "N-1.1",
    category: "Numeracy",
    grade: "Grade 1",
    question: "How many fingers are on both hands?",
    answer: "10 fingers",
  },

  // Grade 1 - Colours
  {
    id: "FC-004",
    outcomeId: "L-1.2",
    category: "Literacy",
    grade: "Grade 1",
    question: "What is the colour of the sun?",
    answer: "Yellow",
  },
  {
    id: "FC-005",
    outcomeId: "L-1.2",
    category: "Literacy",
    grade: "Grade 1",
    question: "What is the colour of grass?",
    answer: "Green",
  },
  {
    id: "FC-006",
    outcomeId: "L-1.2",
    category: "Literacy",
    grade: "Grade 1",
    question: "Name three primary colours.",
    answer: "Red, Blue and Yellow",
  },

  // Grade 1 - Animals
  {
    id: "FC-007",
    outcomeId: "L-1.4",
    category: "Literacy",
    grade: "Grade 1",
    question: "Which animal is known as the king of the jungle?",
    answer: "Lion",
  },
  {
    id: "FC-008",
    outcomeId: "L-1.4",
    category: "Literacy",
    grade: "Grade 1",
    question: "Which animal gives us milk?",
    answer: "Cow",
  },
  {
    id: "FC-009",
    outcomeId: "L-1.4",
    category: "Literacy",
    grade: "Grade 1",
    question: "What sound does a dog make?",
    answer: "Bark",
  },

  // Grade 2 - Family and Home
  {
    id: "FC-010",
    outcomeId: "L-2.1",
    category: "Literacy",
    grade: "Grade 2",
    question: "Name five members of a family.",
    answer: "Father, Mother, Brother, Sister and Grandparents.",
  },
  {
    id: "FC-011",
    outcomeId: "L-2.1",
    category: "Literacy",
    grade: "Grade 2",
    question: "Name three things found in a home.",
    answer: "Table, Chair and Bed.",
  },
  {
    id: "FC-012",
    outcomeId: "L-2.1",
    category: "Literacy",
    grade: "Grade 2",
    question: "Where do children go to learn?",
    answer: "School",
  },

  // Grade 2 - Nature
  {
    id: "FC-013",
    outcomeId: "L-2.3",
    category: "Literacy",
    grade: "Grade 2",
    question: "Name three types of plants.",
    answer: "Trees, Shrubs and Herbs.",
  },
  {
    id: "FC-014",
    outcomeId: "L-2.3",
    category: "Literacy",
    grade: "Grade 2",
    question: "What do plants need to grow?",
    answer: "Water, sunlight, air and nutrients.",
  },
  {
    id: "FC-015",
    outcomeId: "L-2.3",
    category: "Literacy",
    grade: "Grade 2",
    question: "Why should we protect trees?",
    answer: "Trees provide oxygen, shade, food and shelter for animals.",
  },

  // Grade 2 - Addition
  {
    id: "FC-016",
    outcomeId: "N-2.1",
    category: "Numeracy",
    grade: "Grade 2",
    question: "What is 2 + 3?",
    answer: "5",
  },
  {
    id: "FC-017",
    outcomeId: "N-2.1",
    category: "Numeracy",
    grade: "Grade 2",
    question: "What is 4 + 5?",
    answer: "9",
  },
  {
    id: "FC-018",
    outcomeId: "N-2.1",
    category: "Numeracy",
    grade: "Grade 2",
    question: "What is 6 + 2?",
    answer: "8",
  },
];