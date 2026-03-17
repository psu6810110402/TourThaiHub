import {test , expect } from "@playwright/test";
test.describe("login", () => {
    test("should login", async ({ page }) => {
        // Mock the backend auth API
        await page.route("**/auth/login", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    user: {
                        id: "1",
                        email: "test@example.com",
                        firstName: "Test",
                        lastName: "User",
                        role: "CUSTOMER"
                    },
                    access_token: "mock-jwt-token"
                })
            });
        });
        await page.route("**/auth/verify", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    user: {
                        id: "1",
                        email: "test@example.com",
                        firstName: "Test",
                        lastName: "User",
                        role: "CUSTOMER"
                    },
                    access_token: "mock-jwt-token"
                })
            });
        });

        await page.route("**/auth/verify", async (route) => {
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    user: {
                        id: "1",
                        email: "test@example.com",
                        firstName: "Test",
                        lastName: "User",
                        role: "CUSTOMER"
                    },
                    access_token: "mock-jwt-token"
                })
            });
        }); 
        await page.goto("http://localhost:3010");
        await expect(page).toHaveTitle(/TourThaiHub/i);
        await page.goto("http://localhost:3010/login");
        await page.getByPlaceholder("name@example.com").fill("test@example.com");
        await page.getByPlaceholder("••••••••").fill("password");
        await page.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
        await expect(page).toHaveURL("http://localhost:3010/");
    })
})  