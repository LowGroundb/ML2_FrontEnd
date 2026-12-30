export interface ApiFoodItem {
    name: string;
    caloriesPer100g: number;
    proteinPer100g: number;
    carbsPer100g: number;
    fatPer100g: number;
}

export interface UserProfileResponse {
    userId?: number;
    name: string;
    email?: string;
    age: number;
    height: number;
    weight: number;
    gender: string;
    activityLevel?: string;
}

export interface UserGoalRecord {
    goalId?: number;
    userId?: number;
    goal?: "lose" | "maintain" | "gain";
    goalWeight?: number;
}

export interface MealFoodEntry {
    name: string;
    caloriesPer100g: number;
}

export interface MealLogPayload {
    mealType: string;
    timestamp: string;
    totalCalories: number;
    foods: MealFoodEntry[];
    protein?: number;
    carbs?: number;
    fat?: number;
}

export interface MealLogResponse {
    message: string;
    meal: MealLogPayload & {
        mealId: number;
        userId: number;
    };
}

export interface ExerciseLogPayload {
    type: string;
    durationMinutes: number;
    caloriesBurned: number;
    timestamp: string;
}

export interface ExerciseLogResponse {
    message: string;
    exercise: ExerciseLogPayload & {
        exerciseId: number;
        userId: number;
    };
}

interface ImportMetaEnvLike {
    VITE_API_BASE_URL?: string;
}

const envBaseUrl = (
    import.meta as unknown as { env?: ImportMetaEnvLike }
).env?.VITE_API_BASE_URL;

const API_BASE_URL = (
    envBaseUrl || "http://localhost:8080/api"
).replace(/\/+$/, "");

export const api = {
    // 1. GET /api/user/:userId
    getUser: async (userId: number): Promise<UserProfileResponse> => {
        const response = await fetch(`${API_BASE_URL}/user/${userId}`);
        if (!response.ok) throw new Error("Failed to fetch user");
        return response.json() as Promise<UserProfileResponse>;
    },

    // 2. GET /api/user/:userId/goals
    getUserGoals: async (userId: number): Promise<UserGoalRecord[]> => {
        const response = await fetch(`${API_BASE_URL}/user/${userId}/goals`);
        if (!response.ok) throw new Error("Failed to fetch user goals");
        return response.json() as Promise<UserGoalRecord[]>;
    },

    // 3. GET /api/foods
    getAllFoods: async (): Promise<ApiFoodItem[]> => {
        const response = await fetch(`${API_BASE_URL}/foods`);
        if (!response.ok) throw new Error("Failed to fetch foods");
        return response.json() as Promise<ApiFoodItem[]>;
    },

    // 4. GET /api/foods/search?query=...
    searchFoods: async (query: string): Promise<ApiFoodItem[]> => {
        const response = await fetch(
            `${API_BASE_URL}/foods/search?query=${encodeURIComponent(query)}`,
        );
        if (!response.ok) throw new Error("Failed to search foods");
        return response.json() as Promise<ApiFoodItem[]>;
    },

    // 5. POST /api/users/:userId/meal
    logMeal: async (
        userId: number,
        mealData: MealLogPayload,
    ): Promise<MealLogResponse> => {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/meal`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(mealData),
        });
        if (!response.ok) throw new Error("Failed to log meal");
        return response.json() as Promise<MealLogResponse>;
    },

    // 6. POST /api/users/:userId/exercises
    logExercise: async (
        userId: number,
        exerciseData: ExerciseLogPayload,
    ): Promise<ExerciseLogResponse> => {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/exercises`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(exerciseData),
        });
        if (!response.ok) throw new Error("Failed to log exercise");
        return response.json() as Promise<ExerciseLogResponse>;
    },
};
