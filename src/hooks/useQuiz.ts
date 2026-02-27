"use client";

import { useReducer } from "react";

export interface QuizState {
  step: number;
  background: string;
  year: string;
  currentSkills: string[];
  interests: string[];
  hoursPerDay: number;
  goal: string;
}

type Action =
  | { type: "SET_BACKGROUND"; payload: string }
  | { type: "SET_YEAR"; payload: string }
  | { type: "TOGGLE_SKILL"; payload: string }
  | { type: "TOGGLE_INTEREST"; payload: string }
  | { type: "SET_HOURS"; payload: number }
  | { type: "SET_GOAL"; payload: string }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" };

const initialState: QuizState = {
  step: 0,
  background: "",
  year: "",
  currentSkills: [],
  interests: [],
  hoursPerDay: 2,
  goal: "",
};

function quizReducer(state: QuizState, action: Action): QuizState {
  switch (action.type) {
    case "SET_BACKGROUND":
      return { ...state, background: action.payload };
    case "SET_YEAR":
      return { ...state, year: action.payload };
    case "TOGGLE_SKILL": {
      const skills = state.currentSkills.includes(action.payload)
        ? state.currentSkills.filter((s) => s !== action.payload)
        : [...state.currentSkills, action.payload];
      return { ...state, currentSkills: skills };
    }
    case "TOGGLE_INTEREST": {
      const interests = state.interests.includes(action.payload)
        ? state.interests.filter((i) => i !== action.payload)
        : [...state.interests, action.payload];
      return { ...state, interests: interests };
    }
    case "SET_HOURS":
      return { ...state, hoursPerDay: action.payload };
    case "SET_GOAL":
      return { ...state, goal: action.payload };
    case "NEXT_STEP":
      return { ...state, step: Math.min(state.step + 1, 5) };
    case "PREV_STEP":
      return { ...state, step: Math.max(state.step - 1, 0) };
    default:
      return state;
  }
}

export function useQuiz() {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  const canProceed = (): boolean => {
    switch (state.step) {
      case 0:
        return state.background.length > 0;
      case 1:
        return state.year.length > 0;
      case 2:
        return state.currentSkills.length > 0;
      case 3:
        return state.interests.length > 0;
      case 4:
        return state.hoursPerDay > 0;
      case 5:
        return state.goal.length > 0;
      default:
        return false;
    }
  };

  return { state, dispatch, canProceed };
}
