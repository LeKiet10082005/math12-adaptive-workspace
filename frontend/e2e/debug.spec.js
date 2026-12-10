import { test } from "@playwright/test";

test("debug app boot", async ({ page }) => {
  page.on("console", (message) => console.log("BROWSER_CONSOLE", message.type(), message.text()));
  page.on("pageerror", (error) => console.log("BROWSER_ERROR", error.stack));
  page.on("requestfailed", (request) => console.log("REQUEST_FAILED", request.url(), request.failure()?.errorText));
  page.on("response", (response) => { if (response.status() >= 400) console.log("BAD_RESPONSE", response.status(), response.url()); });
  await page.goto("/");
  await page.waitForTimeout(1000);
  console.log("BODY_TEXT", await page.locator("body").innerText());
  console.log("ROOT_HTML", (await page.locator("#root").innerHTML()).slice(0, 600));
});
