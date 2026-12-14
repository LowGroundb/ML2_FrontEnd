import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/app/App";

const apiMock = vi.hoisted(() => ({
  getUser: vi.fn(),
  getUserGoals: vi.fn(),
  getAllFoods: vi.fn(),
  searchFoods: vi.fn(),
  logMeal: vi.fn(),
  logExercise: vi.fn(),
}));

vi.mock("../../src/services/api", () => ({ api: apiMock }));

beforeEach(() => {
  vi.clearAllMocks();
  apiMock.getUser.mockResolvedValue({
    name: "Test User",
    age: 30,
    weight: 75,
    height: 180,
    gender: "male",
  });
  apiMock.getUserGoals.mockResolvedValue({});
  apiMock.getAllFoods.mockRejectedValue(new Error("Use local food options"));
  apiMock.searchFoods.mockResolvedValue([]);
  apiMock.logMeal.mockResolvedValue({});
  apiMock.logExercise.mockResolvedValue({});
});

afterEach(() => {
  cleanup();
});

async function renderApp() {
  render(<App />);
  await screen.findByText("Good morning, Test.");
}

async function addGreekYogurtMeal() {
  fireEvent.click(screen.getByRole("button", { name: /Add a meal/ }));
  fireEvent.click(await screen.findByRole("button", { name: /Greek yogurt bowl/ }));
  fireEvent.click(screen.getByRole("button", { name: "Add to today" }));
  await screen.findByText(/340 eaten/);
}

describe("fitness tracking flows", () => {
  it("keeps onboarding disabled until all required personal details are entered", async () => {
    await renderApp();

    fireEvent.click(screen.getByRole("button", { name: "Open profile" }));
    fireEvent.click(screen.getByRole("button", { name: "Restart onboarding" }));
    fireEvent.click(screen.getByRole("button", { name: /Get started/ }));

    const continueButton = screen.getByRole("button", { name: /Continue/ }) as HTMLButtonElement;
    expect(continueButton.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Riley Doe" } });
    fireEvent.change(screen.getByLabelText("Age"), { target: { value: "28" } });
    fireEvent.change(screen.getByLabelText("Height · cm"), { target: { value: "175" } });
    expect(continueButton.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Weight · kg"), { target: { value: "72" } });
    expect(continueButton.disabled).toBe(false);

    fireEvent.click(continueButton);
    expect(screen.getByRole("heading", { name: "Where are you headed?" })).toBeTruthy();
  });

  it("adds a meal and updates the daily calorie summary", async () => {
    await renderApp();

    await addGreekYogurtMeal();

    expect(screen.getByText("Greek yogurt bowl")).toBeTruthy();
    expect(apiMock.logMeal).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        totalCalories: 340,
        foods: [{ name: "Greek yogurt bowl", caloriesPer100g: 340 }],
      }),
    );
  });

it("shows an error banner until dismissed when meal logging fails", async () => {
  const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  apiMock.logMeal.mockRejectedValueOnce(new Error("Failed to log meal"));
  await renderApp();

  await addGreekYogurtMeal();

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toMatch(/could not sync meal to the server/i);

  // Still visible before dismissal
  expect(screen.getByRole("alert")).toBeTruthy();

  // Dismisses when clicking the dismiss button
  fireEvent.click(screen.getByRole("button", { name: "Dismiss error" }));
  expect(screen.queryByRole("alert")).toBeNull();

  consoleErrorSpy.mockRestore();
});

  it("removes a logged meal and updates the summary", async () => {
    await renderApp();
    await addGreekYogurtMeal();

    fireEvent.click(screen.getByRole("button", { name: "Delete Greek yogurt bowl" }));

    expect(screen.getByText("Your day is ready for its first entry.")).toBeTruthy();
    expect(screen.getByText(/0 eaten/)).toBeTruthy();
  });

  it("logs an exercise with its estimated calories burned", async () => {
    await renderApp();

    fireEvent.click(screen.getByRole("button", { name: /Add exercise/ }));
    fireEvent.click(screen.getByRole("button", { name: "Log 315 calories burned" }));

    expect(await screen.findByText("Outdoor run")).toBeTruthy();
    expect(screen.getByText(/315 burned/)).toBeTruthy();
    expect(apiMock.logExercise).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        type: "Outdoor run",
        durationMinutes: 30,
        caloriesBurned: 315,
      }),
    );
  });
});
