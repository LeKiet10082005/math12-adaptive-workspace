import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "../..");
const screenshotRoot = path.join(projectRoot, "docs", "ui", "screenshots");
const viewportCases = [
  { width: 1440, height: 1000 },
  { width: 1024, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

const fixtureTree = [
  {
    id: "K",
    name: "KIẾN THỨC NỀN TẢNG",
    chapters: [
      { id: "KA", name: "ĐẠO HÀM VÀ ỨNG DỤNG TRONG BÀI TOÁN THỰC TIỄN", topics: [
        { id: "KA1", name: "TÍNH ĐƠN ĐIỆU VÀ CỰC TRỊ CỦA HÀM SỐ" },
        { id: "KA2", name: "GIÁ TRỊ LỚN NHẤT VÀ GIÁ TRỊ NHỎ NHẤT CỦA HÀM SỐ" },
        { id: "KA3", name: "ỨNG DỤNG ĐẠO HÀM ĐỂ GIẢI QUYẾT VẤN ĐỀ THỰC TIỄN" },
      ] },
      { id: "KB", name: "THỐNG KÊ VÀ CÁC ĐẠI LƯỢNG ĐẶC TRƯNG", topics: [
        { id: "KB1", name: "KHOẢNG BIẾN THIÊN VÀ KHOẢNG TỨ PHÂN VỊ" },
        { id: "KB2", name: "PHƯƠNG SAI VÀ ĐỘ LỆCH CHUẨN" },
      ] },
      { id: "KC", name: "NGUYÊN HÀM, TÍCH PHÂN VÀ ỨNG DỤNG", topics: [
        { id: "KC1", name: "NGUYÊN HÀM" },
        { id: "KC2", name: "TÍCH PHÂN" },
      ] },
    ],
  },
  { id: "I", name: "CHUYÊN ĐỀ NÂNG CAO", chapters: [
    { id: "IA", name: "BÀI TOÁN TỐI ƯU HÓA", topics: [{ id: "IA1", name: "CÁC BÀI TOÁN TỐI ƯU HÓA VỀ KINH TẾ" }] },
  ] },
  { id: "E", name: "TỔNG ÔN TRỌNG ĐIỂM", chapters: [
    { id: "EA", name: "TỔNG HỢP KIẾN THỨC", topics: [{ id: "EA1", name: "ÔN TẬP TỔNG HỢP" }] },
  ] },
  { id: "T", name: "LUYỆN ĐỀ THỰC CHIẾN", chapters: [
    { id: "TA", name: "ĐỀ LUYỆN TẬP", topics: [{ id: "TA1", name: "ĐỀ LUYỆN TẬP SỐ 1" }] },
  ] },
  { id: "P2", name: "TRỌNG TÂM ĐÚNG / SAI", chapters: [
    { id: "P2A", name: "CÂU HỎI ĐÚNG / SAI", topics: [{ id: "P2A1", name: "LUYỆN TẬP DẠNG ĐÚNG / SAI" }] },
  ] },
  { id: "P3", name: "TRỌNG TÂM TRẢ LỜI NGẮN", chapters: [
    { id: "P3A", name: "CÂU HỎI TRẢ LỜI NGẮN", topics: [{ id: "P3A1", name: "LUYỆN TẬP TRẢ LỜI NGẮN" }] },
  ] },
  { id: "DE_SO", name: "CHỮA ĐỀ TRƯỜNG / SỞ", chapters: [] },
];

const fixtureProgress = [
  { topicId: "KA1", submitted: true, viewCount: 5, completionPercent: 100, scorePercent: 90, lastAccessed: "2026-12-02T09:00:00Z" },
  { topicId: "KA2", submitted: true, viewCount: 3, completionPercent: 100, scorePercent: 80, lastAccessed: "2026-12-03T09:00:00Z" },
  { topicId: "KA3", submitted: false, viewCount: 2, completionPercent: 40, scorePercent: 0, lastAccessed: "2026-12-04T09:00:00Z" },
  { topicId: "KB1", submitted: true, viewCount: 4, completionPercent: 100, scorePercent: 75, lastAccessed: "2026-12-05T09:00:00Z" },
];

const fixtureDocuments = {
  topic: { id: "KA1", name: fixtureTree[0].chapters[0].topics[0].name },
  homeworkSubmitted: false,
  documents: [
    { type: "nen_tang", name: "Nền tảng", url: null, locked: false },
    { type: "luyen_tap", name: "Luyện tập", url: null, locked: false },
    { type: "dap_an_nen_tang", name: "Đáp án nền tảng", url: null, locked: true },
    { type: "dap_an_luyen_tap", name: "Đáp án luyện tập", url: null, locked: true },
  ],
  sheet: { part1: [1, 2], part2: [3], part3: [4] },
};

const fixtureTopicDocuments = (topicId) => ({
  topic: { id: topicId, name: topicId === "IA1" ? "Các bài toán tối ưu hóa về kinh tế" : "Nội dung chuyên đề" },
  homeworkSubmitted: false,
  documents: [
    { type: "nen_tang", name: "Nền tảng", url: null, locked: false },
    { type: "luyen_tap", name: "Luyện tập", url: null, locked: false },
  ],
  sheet: { part1: [1], part2: [], part3: [] },
});

const fixtureGroups = [
  { id: 1, name: "Lớp 12A1" },
  { id: 2, name: "Lớp 12A2" },
];

const fixtureAnalytics = [
  { studentId: 10, fullName: "Nguyễn Minh Anh", classGroup: "Lớp 12A1", viewCount: 5, submitted: true, scorePercent: 90, completionPercent: 100, lastAccessed: "2026-12-05T09:00:00Z" },
  { studentId: 11, fullName: "Trần Gia Huy", classGroup: "Lớp 12A1", viewCount: 2, submitted: false, scorePercent: 0, completionPercent: 40, lastAccessed: "2026-12-06T10:00:00Z" },
];

const screens = [
  { id: "login", route: "/", role: null, ready: ".login-card" },
  { id: "course-hub", route: "/", role: "student", ready: ".hub-page-heading" },
  { id: "course-detail", route: "/course/K", role: "student", ready: ".course-detail-header" },
  { id: "chapter-topics", route: "/chapter/K/KA", role: "student", ready: ".chapter-summary" },
  { id: "student-workspace", route: "/topic/KA1/K/KA", role: "student", ready: ".workspace-content" },
  { id: "student-dashboard", route: "/progress", role: "student", ready: ".student-overview-section" },
  { id: "teacher-dashboard", route: "/class", role: "admin", ready: ".teacher-chart-card" },
];

const strongScreens = [
  { id: "login", route: "/", role: null, ready: ".login-card" },
  { id: "student-home", route: "/", role: "student", ready: ".hub-page-heading" },
  { id: "student-progress", route: "/progress", role: "student", ready: ".student-overview-section" },
  { id: "course-k", route: "/course/K", role: "student", ready: ".course-detail-header" },
  { id: "chapter-ka", route: "/chapter/K/KA", role: "student", ready: ".chapter-summary" },
  { id: "chapter-ia", route: "/chapter/I/IA", role: "student", ready: ".chapter-summary" },
  { id: "topic-ia1", route: "/topic/IA1/I/IA", role: "student", ready: ".workspace-content" },
  { id: "teacher-home", route: "/class", role: "admin", ready: ".teacher-chart-card" },
];

async function mockApi(page) {
  let role = "student";
  await page.route("http://localhost:5000/api/**", async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname.replace(/\/+$/, "");
    let body;
    if (pathname.endsWith("/auth/me")) {
      body = { id: role === "admin" ? 90 : 12, role, fullName: role === "admin" ? "Giáo viên Toán" : "Học viên Toán 12 - 01", classGroup: "Lớp 12A1" };
    } else if (pathname.endsWith("/auth/login")) {
      body = { token: "playwright-fixture-token", user: { id: 12, role: "student", fullName: "Học viên Toán 12 - 01", classGroup: "Lớp 12A1" } };
    } else if (pathname.endsWith("/courses/tree")) {
      body = fixtureTree;
    } else if (pathname.endsWith("/student/progress")) {
      body = fixtureProgress;
    } else if (pathname.endsWith("/class-groups")) {
      body = fixtureGroups;
    } else if (pathname.endsWith("/admin/analytics")) {
      body = fixtureAnalytics;
    } else if (pathname.endsWith("/topics/KA1/documents")) {
      body = fixtureDocuments;
    } else if (pathname.endsWith("/topics/IA1/documents")) {
      body = fixtureTopicDocuments("IA1");
    } else if (pathname.endsWith("/homework/submit")) {
      body = { unlocked: true, result: { earned: 1, max: 1, percent: 100 }, progress: { completionPercent: 100, scorePercent: 100 } };
    } else {
      return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ message: "Fixture endpoint not found" }) });
    }
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(body) });
  });

  return async (screen, viewport) => {
    role = screen.role || "student";
    await page.setViewportSize(viewport);
    if (!screen.role) {
      await page.goto(screen.route);
    } else {
      await page.goto("/");
      await page.evaluate((selectedRole) => {
        localStorage.setItem("token", "playwright-fixture-token");
        localStorage.setItem("playwright-role", selectedRole);
      }, role);
      await page.goto(screen.route);
    }
    if (process.env.UI_DEBUG) console.log("SCREEN_READY_DEBUG", screen.id, await page.locator("body").innerText().catch(() => "<no body>"));
    await page.locator(screen.ready).waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
}

test("captures baseline and final screenshots for each primary screen", async ({ page }) => {
  test.setTimeout(120_000);
  const openScreen = await mockApi(page);
  const phase = process.env.UI_SCREENSHOT_PHASE === "before" ? "before" : "after";
  const viewports = [viewportCases[0], viewportCases[3]];

  for (const screen of screens) {
    for (const viewport of viewports) {
      await openScreen(screen, viewport);
      const folder = path.join(screenshotRoot, phase);
      await fs.mkdir(folder, { recursive: true });
      await page.screenshot({
        path: path.join(folder, `${screen.id}-${viewport.width}.png`),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
});

test("login brand icon, title and tagline have a readable horizontal lockup", async ({ page }) => {
  const openScreen = await mockApi(page);
  await openScreen(screens[0], viewportCases[0]);

  const icon = page.locator(".login-brand-icon");
  const title = page.locator(".login-brand-copy strong");
  const tagline = page.locator(".login-brand-copy small");
  await expect(icon).toBeVisible();
  await expect(title).toBeVisible();
  await expect(tagline).toBeVisible();
  const boxes = await Promise.all([icon, title, tagline].map((locator) => locator.boundingBox()));
  expect(boxes[0].width).toBeGreaterThanOrEqual(36);
  expect(boxes[0].width).toBeLessThanOrEqual(56);
  expect(boxes[1].x).toBeGreaterThanOrEqual(boxes[0].x + boxes[0].width + 8);
  expect(boxes[1].width).toBeGreaterThanOrEqual(180);
  expect(boxes[2].y).toBeGreaterThanOrEqual(boxes[1].y + boxes[1].height + 4);
});

for (const viewport of viewportCases) {
  test(`no overlap, clipping, or horizontal overflow at ${viewport.width}px`, async ({ page }) => {
    const openScreen = await mockApi(page);
    for (const screen of screens) {
      await openScreen(screen, viewport);
      const layout = await page.evaluate(() => {
        const visible = (element) => {
          const style = getComputedStyle(element);
          return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0;
        };
        const clipping = [...document.querySelectorAll("body *")]
          .filter((element) => {
            if (!visible(element) || element.matches("svg, svg *, [aria-hidden='true'], .visually-hidden, thead")) return false;
            const style = getComputedStyle(element);
            const allowTooltipTruncation = element.matches(".sidebar-course-name, .sidebar-chapter-link span:last-child")
              && Boolean(element.closest("[title]"));
            if (allowTooltipTruncation) return false;
            return (style.overflowX === "hidden" || style.overflowX === "clip") && element.scrollWidth > element.clientWidth + 2
              || (style.overflowY === "hidden" || style.overflowY === "clip") && element.scrollHeight > element.clientHeight + 2;
          })
          .map((element) => ({ selector: element.className?.baseVal || element.className, text: element.textContent?.trim().slice(0, 80) }));
        const textRects = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (!node.textContent.trim() || node.parentElement.closest("svg, [aria-hidden='true'], .visually-hidden")) continue;
          const parent = node.parentElement;
          if (!parent || !visible(parent)) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) {
            if (rect.width > 0 && rect.height > 0) textRects.push({ parent, rect: { x: rect.x, y: rect.y, right: rect.right, bottom: rect.bottom }, text: node.textContent.trim().slice(0, 60) });
          }
        }
        const overlaps = [];
        for (let left = 0; left < textRects.length; left += 1) {
          for (let right = left + 1; right < textRects.length; right += 1) {
            const a = textRects[left];
            const b = textRects[right];
            if (a.parent === b.parent || a.parent.contains(b.parent) || b.parent.contains(a.parent)) continue;
            if (a.parent.closest(".top-navbar, .course-sidebar, .teacher-dashboard .data-table")) continue;
            if (b.parent.closest(".top-navbar, .course-sidebar, .teacher-dashboard .data-table")) continue;
            if (Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.x, b.rect.x) > 1
              && Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.y, b.rect.y) > 1) {
              overlaps.push({ a: a.text, b: b.text });
            }
          }
        }
        return {
          viewportWidth: document.documentElement.clientWidth,
          pageWidth: document.documentElement.scrollWidth,
          overflowElements: [...document.querySelectorAll("body *")]
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              return rect.width > 0 && (rect.right > document.documentElement.clientWidth + 2 || rect.left < -2);
            })
            .slice(0, 12)
            .map((element) => ({
              selector: element.className?.baseVal || element.className || element.tagName,
              text: element.textContent?.trim().slice(0, 60),
              rect: element.getBoundingClientRect().toJSON(),
            })),
          clipping,
          overlaps,
        };
      });
      expect(layout.pageWidth, `${screen.id}: horizontal page overflow ${JSON.stringify(layout.overflowElements)}`).toBeLessThanOrEqual(layout.viewportWidth + 1);
      expect(layout.clipping, `${screen.id}: clipped text ${JSON.stringify(layout.clipping)}`).toEqual([]);
      expect(layout.overlaps, `${screen.id}: overlapping text ${JSON.stringify(layout.overlaps)}`).toEqual([]);
    }
  });
}

for (const viewport of viewportCases) {
  test(`strong overlap check and sticky header at ${viewport.width}px`, async ({ page }) => {
    const openScreen = await mockApi(page);
    for (const screen of strongScreens) {
      await openScreen(screen, viewport);
      const evidence = await page.evaluate(() => {
        const visible = (element) => {
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) !== 0;
        };
        const header = document.querySelector(".top-navbar");
        const headerRect = header?.getBoundingClientRect();
        const candidates = [...document.querySelectorAll("body *")].filter((element) =>
          visible(element)
          && element.matches("button, a, input, select, textarea, [role='button'], [role='link'], [role='tab'], .navbar-avatar, .navbar-user, .navbar-user-copy, span, strong, h1, h2, h3, h4, p, small")
          && !element.closest("svg, [aria-hidden='true'], .visually-hidden")
        );
        const overlaps = [];
        for (let i = 0; i < candidates.length; i += 1) {
          for (let j = i + 1; j < candidates.length; j += 1) {
            const a = candidates[i];
            const b = candidates[j];
            if (a === b || a.contains(b) || b.contains(a)) continue;
            if (a.closest(".password-input-wrap") && b.closest(".password-input-wrap")) continue;
            if (a.closest(".login-field") && b.closest(".login-field")) continue;
            const ar = a.getBoundingClientRect();
            const br = b.getBoundingClientRect();
            const overlapWidth = Math.min(ar.right, br.right) - Math.max(ar.left, br.left);
            const overlapHeight = Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top);
            if (overlapWidth > 2 && overlapHeight > 2) {
              overlaps.push({
                a: a.textContent?.trim().slice(0, 50) || a.getAttribute("aria-label") || a.className,
                b: b.textContent?.trim().slice(0, 50) || b.getAttribute("aria-label") || b.className,
                aRect: ar.toJSON(),
                bRect: br.toJSON(),
              });
            }
          }
        }
        const scrollTarget = [...document.querySelectorAll("main h1, main h2, main p, main button")].find((element) => visible(element));
        if (scrollTarget) scrollTarget.scrollIntoView({ block: "center" });
        const targetRect = scrollTarget?.getBoundingClientRect();
        const coveredByHeader = Boolean(
          headerRect && targetRect
          && targetRect.top < headerRect.bottom
          && targetRect.bottom > headerRect.top
          && targetRect.left < headerRect.right
          && targetRect.right > headerRect.left
        );
        window.scrollTo(0, 0);
        return { overlaps: overlaps.slice(0, 30), coveredByHeader };
      });
      expect(evidence.overlaps, `${screen.id}: overlapping interactive/text elements`).toEqual([]);
      expect(evidence.coveredByHeader, `${screen.id}: header covers scrolled target`).toBe(false);
    }
  });
}

test("captures after-fix screenshots for every strong route", async ({ page }) => {
  test.setTimeout(120_000);
  const openScreen = await mockApi(page);
  for (const screen of strongScreens) {
    for (const viewport of [viewportCases[0], viewportCases[3]]) {
      await openScreen(screen, viewport);
      const folder = path.join(screenshotRoot, "after-fix");
      await fs.mkdir(folder, { recursive: true });
      await page.screenshot({
        path: path.join(folder, `${screen.id}-${viewport.width}.png`),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
});

test("login validates fields and submits with the real login flow shape", async ({ page }) => {
  const openScreen = await mockApi(page);
  await openScreen(strongScreens.find((screen) => screen.id === "login"), viewportCases[0]);
  await page.locator(".login-submit").click();
  await expect(page.locator("#login-email-error")).toContainText("Hãy nhập email");
  await expect(page.locator("#login-password-error")).toContainText("Hãy nhập mật khẩu");
  await page.locator("#login-email").fill("hocvien.1@math12.local");
  await page.locator("#login-password").fill("Hocvien123!");
  await page.locator(".login-submit").click();
  await expect(page.locator(".hub-page-heading")).toBeVisible();
});

test("workspace exposes document and answer tabs with matching panels", async ({ page }) => {
  const openScreen = await mockApi(page);
  await openScreen(strongScreens.find((screen) => screen.id === "topic-ia1"), viewportCases[3]);
  await expect(page.locator("#workspace-tab-document")).toHaveAttribute("aria-controls", "workspace-panel-document");
  await expect(page.locator("#workspace-tab-answer")).toHaveAttribute("aria-controls", "workspace-panel-answer");
  await page.locator("#workspace-tab-answer").click();
  await expect(page.locator("#workspace-panel-answer")).toBeVisible();
  await expect(page.locator("#workspace-panel-document")).toBeHidden();
  await page.locator("#workspace-tab-document").click();
  await expect(page.locator("#workspace-panel-document")).toBeVisible();
});

test("account menu supports mouse, escape and arrow keys", async ({ page }) => {
  const openScreen = await mockApi(page);
  await openScreen(strongScreens.find((screen) => screen.id === "student-home"), viewportCases[0]);
  const trigger = page.locator(".navbar-account-trigger");
  await trigger.click();
  await expect(page.locator(".navbar-account-menu")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[role='menuitem']").nth(1)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".navbar-account-menu")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator(".hub-page-heading").click();
  await expect(page.locator(".navbar-account-menu")).toHaveCount(0);
});

test("sidebar marks course chapter and active topic", async ({ page }) => {
  const openScreen = await mockApi(page);
  await openScreen(strongScreens.find((screen) => screen.id === "topic-ia1"), viewportCases[0]);
  await expect(page.locator(".sidebar-course-group.is-current .sidebar-course-link")).toContainText("I");
  await expect(page.locator(".sidebar-course-group.is-current .sidebar-course-link")).toHaveAttribute("data-active-chapter", "IA");
  await expect(page.locator(".sidebar-course-group.is-current .sidebar-course-link")).toHaveAttribute("data-active-topic", "IA1");
});

test("display title dictionary preserves Vietnamese course terms", async ({ page }) => {
  const openScreen = await mockApi(page);
  for (const screen of strongScreens) {
    await openScreen(screen, viewportCases[0]);
    const titles = await page.evaluate(() =>
      [...document.querySelectorAll("h1,h2,h3,strong,option,small")]
        .map((element) => element.textContent?.trim())
        .filter(Boolean)
    );
    for (const title of titles) {
      expect(title).not.toContain("Khóa k");
      expect(title).not.toContain("Khóa i");
      expect(title).not.toContain("phần ii");
      expect(title).not.toContain("thptqg");
      expect(title).not.toContain("bayes");
      expect(title).not.toContain("oxyz");
    }
  }
});

test("all primary screens have no serious or critical axe violations", async ({ page }) => {
  const openScreen = await mockApi(page);
  for (const screen of screens) {
    await openScreen(screen, viewportCases[0]);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const severe = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact));
    expect(severe, `${screen.id} axe violations: ${JSON.stringify(severe.map(({ id, impact, nodes }) => ({ id, impact, nodes: nodes.map((node) => node.target) })))}`).toEqual([]);
  }
});
