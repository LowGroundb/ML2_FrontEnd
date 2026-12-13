import { describe, expect, it } from "vitest";
import { calculateDailyGoals } from "../../src/app/utils/calorieCalculator";

describe("calculateDailyGoals", () => {
  it("calculates a male maintenance plan using the selected activity level", () => {
    const goals = calculateDailyGoals({
      weight: 80,
      height: 180,
      age: 30,
      gender: "male",
      activityLevel: "moderate",
      fitnessGoal: "maintain",
    });

    expect(goals).toEqual({
      dailyCalories: 2759,
      protein: 128,
      carbs: 376,
      fats: 83,
    });
  });

  it("applies the female BMR adjustment and fat-loss targets", () => {
    const goals = calculateDailyGoals({
      weight: 80,
      height: 180,
      age: 30,
      gender: "female",
      activityLevel: "sedentary",
      fitnessGoal: "fat_loss",
    });

    expect(goals).toEqual({
      dailyCalories: 1549,
      protein: 160,
      carbs: 123,
      fats: 46,
    });
  });

  it("raises calorie targets as activity increases", () => {
    const baseMetrics = {
      weight: 80,
      height: 180,
      age: 30,
      gender: "male" as const,
      fitnessGoal: "maintain" as const,
    };
    const activityLevels = ["sedentary", "light", "moderate", "active", "very_active"] as const;
    const calorieTargets = activityLevels.map((activityLevel) =>
      calculateDailyGoals({ ...baseMetrics, activityLevel }).dailyCalories,
    );

    expect(calorieTargets).toEqual([...calorieTargets].sort((a, b) => a - b));
    expect(new Set(calorieTargets).size).toBe(activityLevels.length);
  });

  it("increases calorie and protein targets for muscle gain", () => {
    const baseMetrics = {
      weight: 80,
      height: 180,
      age: 30,
      gender: "male" as const,
      activityLevel: "moderate" as const,
    };

    const maintenance = calculateDailyGoals({ ...baseMetrics, fitnessGoal: "maintain" });
    const muscleGain = calculateDailyGoals({ ...baseMetrics, fitnessGoal: "muscle_gain" });

    expect(muscleGain.dailyCalories).toBeGreaterThan(maintenance.dailyCalories);
    expect(muscleGain.protein).toBeGreaterThan(maintenance.protein);
  });
});
