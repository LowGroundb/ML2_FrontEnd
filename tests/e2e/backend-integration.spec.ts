import { expect, test } from "@playwright/test";

const apiBaseUrl = process.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

test("loads the dashboard using the deployed backend", async ({ page }) => {
  if (!apiBaseUrl) {
    test.skip(true, "Set VITE_API_BASE_URL to run the backend integration test");
    return;
  }
  test.setTimeout(120_000);

  const expectedApiOrigin = new URL(apiBaseUrl).origin;
  const userResponsePromise = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/user/1" &&
      response.request().method() === "GET",
  );

  await page.goto("/");

  const userResponse = await userResponsePromise;
  expect(userResponse.ok()).toBe(true);
  expect(new URL(userResponse.url()).origin).toBe(expectedApiOrigin);

  const user = (await userResponse.json()) as { name?: unknown };
  if (typeof user.name !== "string" || user.name.trim() === "") {
    throw new Error("Backend response did not contain a user name");
  }

  const browserUser = await page.evaluate(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/user/1`);
    if (!response.ok) {
      throw new Error(`Backend returned HTTP ${response.status}`);
    }
    return response.json();
  }, apiBaseUrl);

  expect(browserUser.name).toBe(user.name);
  await expect(
    page.getByRole("heading", {
      name: `Good morning, ${user.name.split(/\s+/)[0]}.`,
    }),
  ).toBeVisible();
});
