import { expect, test } from "@playwright/test";

/**
 * End-to-End Playwright journey covering all 8 core user flows across Desktop & Mobile.
 * Requires running backend (http://localhost:8000) and frontend (http://localhost:3000).
 */
test.describe("HelloHabit Clone — 8 Core User Journeys E2E", () => {
  test("Register -> Login -> Habit -> Complete -> Streaks -> Task -> Calendar -> Journal", async ({
    page,
  }) => {
    const email = `e2e_${Date.now()}@example.com`;
    const password = "E2ePassword123";

    // 1. Register & land on Dashboard
    await page.goto("/register");
    await page.getByLabel("Tên hiển thị").fill("E2E User");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
    await page.getByLabel("Xác nhận mật khẩu").fill(password);
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    // 2. Create a habit from Dashboard
    await page.getByRole("button", { name: "Tạo thói quen" }).click();
    await page.getByLabel("Tên thói quen").fill("Uống 8 ly nước");
    await page.getByRole("button", { name: "Tạo thói quen" }).last().click();
    await expect(page.getByText("Uống 8 ly nước")).toBeVisible();

    // 3. Complete the habit
    await page.getByRole("button", { name: /hoàn thành thói quen uống 8 ly nước/i }).click();

    // 4. View Streak Statistics
    await page.getByRole("link", { name: "Uống 8 ly nước" }).click();
    await expect(page).toHaveURL(/\/habits\//);
    await page.getByRole("radio", { name: "Thống kê & Chuỗi" }).click();
    await expect(page.getByText("Chuỗi hiện tại")).toBeVisible();

    // 5 & 6. Create and Complete a Task
    await page.goto("/tasks");
    await page.getByRole("button", { name: "Tạo công việc" }).click();
    await page.getByLabel("Tiêu đề công việc").fill("Hoàn thành kiểm thử QA");
    await page.getByRole("button", { name: "Tạo công việc" }).last().click();
    await expect(page.getByText("Hoàn thành kiểm thử QA")).toBeVisible();
    await page.getByRole("checkbox", { name: /hoàn thành công việc hoàn thành kiểm thử qa/i }).click();

    // 7. View Calendar
    await page.goto("/calendar");
    await expect(page.getByText("Uống 8 ly nước")).toBeVisible();

    // 8. Create a Journal Entry
    await page.goto("/journal");
    await page.getByRole("button", { name: "Viết nhật ký" }).click();
    await page.getByLabel("Nội dung nhật ký").fill("Hoàn thành toàn bộ 8 hành trình E2E!");
    await page.getByRole("button", { name: "Lưu nhật ký" }).click();
    await expect(page.getByText("Hoàn thành toàn bộ 8 hành trình E2E!")).toBeVisible();
  });
});
