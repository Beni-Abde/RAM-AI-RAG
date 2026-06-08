// backend/src/api/quiz.api.js (NEW FILE)
// This provides quiz list with completion status for each user

import { api } from "./client";

// Liste des quizzes avec statut de complétion
export const fetchQuizzes = async () => {
  const { data } = await api.get("/api/quizzes");
  return data;
};

// Détails d'un quiz
export const fetchQuizById = async (id) => {
  const { data } = await api.get(`/api/quizzes/${id}`);
  return data;
};

// Alias
export const fetchQuiz = fetchQuizById;