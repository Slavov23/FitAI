
import { getToken, saveToken } from "./auth";

const API_URL = "http://192.168.1.15:8000/api/v1";

// ==========================================
// ERROR HANDLING
// ==========================================

function getApiErrorMessage(data: any): string {
  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item: any) => {
        const location = Array.isArray(item.loc)
          ? item.loc.join(" → ")
          : "";

        const message = item.msg || "Invalid input";

        return location ? `${location}: ${message}` : message;
      })
      .join("\n");
  }

  if (data.detail && typeof data.detail === "object") {
    return (
      data.detail.message ||
      data.detail.msg ||
      JSON.stringify(data.detail)
    );
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  return "Something went wrong. Please try again.";
}

// ==========================================
// EXERCISES
// ==========================================

export interface Exercise {
  id: string;
  name: string;
  description: string;
  instructions: string[];
  tips: string[];
  category: string;
  body_part: string;
  difficulty: string;
  equipment: string[];
  primary_muscles: string[];
  secondary_muscles: string[];
  images: Record<string, unknown> | null;
}

export interface ExerciseFilters {
  search?: string;
  body_part?: string;
  difficulty?: string;
  category?: string;
  equipment?: string;
}

export async function getExercises(
  limit: number = 100,
  offset: number = 0,
  filters: ExerciseFilters = {}
): Promise<Exercise[]> {
  const params = new URLSearchParams();

  params.append("limit", String(limit));
  params.append("offset", String(offset));

  if (filters.search?.trim()) {
    params.append("search", filters.search.trim());
  }

  if (filters.body_part) {
    params.append("body_part", filters.body_part);
  }

  if (filters.difficulty) {
    params.append("difficulty", filters.difficulty);
  }

  if (filters.category) {
    params.append("category", filters.category);
  }

  if (filters.equipment) {
    params.append("equipment", filters.equipment);
  }

  const response = await fetch(
    `${API_URL}/exercises/?${params.toString()}`
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error));
  }

  return response.json();
}

export async function getExerciseById(id: string): Promise<Exercise> {
  const response = await fetch(`${API_URL}/exercises/${id}`);

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error));
  }

  return response.json();
}

// ==========================================
// AUTHENTICATION
// ==========================================

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface User {
  id: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data));
  }

  if (!data?.access_token) {
    throw new Error("Server did not return an access token.");
  }

  await saveToken(data.access_token);

  return data as LoginResponse;
}

export async function getCurrentUser(): Promise<User> {
  const token = await getToken();

  if (!token) {
    throw new Error("Not authenticated");
  }

  const response = await fetch(`${API_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(getApiErrorMessage(error));
  }

  return response.json();
}

// ==========================================
// WORKOUT TYPES
// ==========================================

export interface Workout {
  id: string;
  user_id: string;
  name: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface WorkoutSet {
  id: string;
  workout_exercise_id: string;
  set_number: number;
  reps: number | null;
  weight_kg: number | null;
  rest_seconds: number | null;
  is_completed: boolean;
  completed_at: string | null;
}

export interface WorkoutExercise {
  id: string;
  workout_id: string;
  exercise_id: string;
  position: number;
  exercise: Exercise;
  sets: WorkoutSet[];
}

export interface WorkoutDetails extends Workout {
  exercises: WorkoutExercise[];
}

// ==========================================
// WORKOUT REQUEST
// ==========================================

async function workoutRequest<T>(
  endpoint: string,
  method = "GET",
  body?: object
): Promise<T> {
  const token = await getToken();

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(`${API_URL}/workouts${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.error("Workout API error:", response.status, data);

    throw new Error(getApiErrorMessage(data));
  }

  return data as T;
}

// ==========================================
// WORKOUT FUNCTIONS
// ==========================================

export async function startWorkout(name = "My Workout") {
  return workoutRequest<Workout>("/", "POST", { name });
}

export async function getActiveWorkout() {
  return workoutRequest<WorkoutDetails>("/active");
}

export async function getWorkoutDetails(workoutId: string) {
  return workoutRequest<WorkoutDetails>(`/${workoutId}`);
}

export async function addExerciseToWorkout(
  workoutId: string,
  exerciseId: string,
  position: number
) {
  return workoutRequest<WorkoutExercise>(
    `/${workoutId}/exercises`,
    "POST",
    {
      exercise_id: exerciseId,
      position,
    }
  );
}

export async function addWorkoutSet(
  workoutExerciseId: string,
  setNumber: number,
  reps: number,
  weightKg: number,
  restSeconds = 60
) {
  return workoutRequest<WorkoutSet>(
    `/exercises/${workoutExerciseId}/sets`,
    "POST",
    {
      set_number: setNumber,
      reps,
      weight_kg: weightKg,
      rest_seconds: restSeconds,
    }
  );
}

export async function completeWorkoutSet(setId: string) {
  return workoutRequest<WorkoutSet>(
    `/sets/${setId}/complete`,
    "PATCH"
  );
}

export async function finishWorkout(workoutId: string) {
  return workoutRequest<Workout>(
    `/${workoutId}/complete`,
    "PATCH"
  );
}

export async function getWorkoutHistory() {
  return workoutRequest<Workout[]>("/history");
}

export async function removeExerciseFromWorkout(
  workoutId: string,
  workoutExerciseId: string
): Promise<void> {
  await workoutRequest(
    `/${workoutId}/exercises/${workoutExerciseId}`,
    "DELETE"
  );
}
