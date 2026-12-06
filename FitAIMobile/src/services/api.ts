
const API_URL = "http://192.168.1.15:8000/api/v1";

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
    throw new Error("Could not load exercises");
  }

  return response.json();
}

export async function getExerciseById(id: string): Promise<Exercise> {
  const response = await fetch(`${API_URL}/exercises/${id}`);

  if (!response.ok) {
    throw new Error("Could not load exercise");
  }

  return response.json();
}
