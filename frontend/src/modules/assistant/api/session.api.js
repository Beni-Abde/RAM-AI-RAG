import { api } from "./client";

export const startSession = async (quizId) =>
  (await api.post("/api/sessions/start", { quizId })).data;

export const submitSession = async (sessionId, answers) =>
  (await api.post(`/api/sessions/${sessionId}/submit`, { answers })).data;

export const finishSession = async (sessionId, score) =>
  (await api.post(`/api/sessions/${sessionId}/finish`, { score })).data;

export const claimReward = async (sessionId) =>
  (await api.post("/api/rewards/claim", { sessionId })).data;
