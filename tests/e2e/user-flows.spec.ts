import { expect, test, type Page } from "@playwright/test";

async function mockBackend(page: Page) {
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    const corsHeaders = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
    };

    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    let response: unknown = {};
    if (pathname === "/api/user/1") {
      response = {
        name: "Test User",
        age: 30,
        weight: 75,
        height: 180,
        gender: "male",
      };
    } else if (pathname === "/api/foods") {
      response = [
        {
          name: "Greek yogurt bowl",
          caloriesPer100g: 340,
          proteinPer100g: 28,
          carbsPer100g: 42,
          fatPer100g: 7,
        },
      ];
    }

    await route.fulfill({ status: 200, json: response, headers: corsHeaders });
  });
}

async function openOnboarding(page: Page) {
  await page.getByRole("button", { name: "Open profile" }).click();
  await page.getByRole("button", { name: "Restart onboarding" }).click();
}

test("happy path: completes all four onboarding screens and opens the dashboard", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Good morning, Test." })).toBeVisible();
  await openOnboarding(page);

  await expect(page.getByRole("heading", { name: "Fitness that fits your life." })).toBeVisible();
  await page.getByRole("button", { name: /Get started/ }).click();

  await expect(page.getByRole("heading", { name: "Tell us about yourself." })).toBeVisible();
  await page.getByLabel("Your name").fill("Alex Morgan");
  await page.getByLabel("Age").fill("28");
  await page.getByLabel("Height · cm").fill("175");
  await page.getByLabel("Weight · kg").fill("72");
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByRole("heading", { name: "Where are you headed?" })).toBeVisible();
  await page.getByRole("button", { name: /Build strength/ }).click();
  await page.getByLabel("Weekly activity").selectOption("active");
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByRole("heading", { name: "Now the journey begins!" })).toBeVisible();
  await expect(page.getByText("You’re all set, Alex")).toBeVisible();
  await page.getByRole("button", { name: "Open my dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Good morning, Alex." })).toBeVisible();
});

test("happy path: tracks a meal and exercise, then deletes the meal", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Good morning, Test." })).toBeVisible();

  await page.getByRole("button", { name: /Add a meal/ }).click();
  await page.getByRole("button", { name: /Greek yogurt bowl/ }).click();
  await page.getByRole("button", { name: "Add to today" }).click();
  await expect(page.getByText(/340 eaten/)).toBeVisible();

  await page.getByRole("button", { name: /Add exercise/ }).click();
  await page.getByRole("button", { name: "Log 315 calories burned" }).click();
  await expect(page.getByText("Outdoor run")).toBeVisible();
  await expect(page.getByText(/315 burned/)).toBeVisible();

  const mealRow = page.getByText("Greek yogurt bowl", { exact: true }).locator("..").locator("..");
  await mealRow.hover();
  const deleteMealButton = page.getByRole("button", { name: "Delete Greek yogurt bowl" });
  await expect(deleteMealButton).toBeVisible();
  await deleteMealButton.click();
  await expect(page.getByText(/0 eaten/)).toBeVisible();
  await expect(page.getByText(/315 burned/)).toBeVisible();
  await expect(page.getByText("Outdoor run")).toBeVisible();
});

test("unhappy path: prevents continuing onboarding with incomplete details", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Good morning, Test." })).toBeVisible();
  await openOnboarding(page);
  await page.getByRole("button", { name: /Get started/ }).click();

  const continueButton = page.getByRole("button", { name: /Continue/ });
  await expect(page.getByRole("heading", { name: "Tell us about yourself." })).toBeVisible();
  await expect(continueButton).toBeDisabled();
});
