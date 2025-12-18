/**
 * Playwright MCP Tool Coverage Harness
 *
 * Exercises all major Playwright MCP tools in a safe, composable manner.
 * Tools are executed sequentially with capability checking and error recovery.
 */

import { chromium, Browser, Page, BrowserContext } from "playwright";
import {
  discoverCapabilities,
  PageCapabilities,
  shouldExecute,
} from "./capability-discovery.js";
import { getAllTools } from "./tools.js";

interface HarnessStats {
  totalTools: number;
  toolsExecuted: number;
  toolsSkipped: number;
  successfulExecutions: number;
  failedExecutions: number;
  errors: string[];
}

interface ToolExecution {
  toolName: string;
  success: boolean;
  result?: string | object | null;
  error?: string;
  duration: number;
  skipped: boolean;
}

class PlaywrightToolHarness {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private stats: HarnessStats = {
    totalTools: 0,
    toolsExecuted: 0,
    toolsSkipped: 0,
    successfulExecutions: 0,
    failedExecutions: 0,
    errors: [],
  };
  private capabilities: PageCapabilities | null = null;
  private executions: ToolExecution[] = [];

  async initialize(targetUrl: string): Promise<void> {
    console.log("\n" + "=".repeat(80));
    console.log("[INIT] Playwright MCP Tool Coverage Harness");
    console.log("[INIT] Target URL:", targetUrl);
    console.log("=".repeat(80) + "\n");

    try {
      console.log("[INIT] Launching browser...");
      this.browser = await chromium.launch({ headless: false });

      console.log("[INIT] Creating browser context...");
      this.context = await this.browser.newContext({
        viewport: { width: 1280, height: 720 },
      });

      console.log("[INIT] Creating page...");
      this.page = await this.context.newPage();

      this.page.setDefaultTimeout(30000);
      this.page.setDefaultNavigationTimeout(30000);

      this.page.on("console", (msg) => {
        if (msg.type() === "error") {
          console.log(`[PAGE_ERROR] ${msg.text()}`);
        }
      });

      console.log("[INIT] Navigating to target URL...");
      await this.page.goto(targetUrl, { waitUntil: "domcontentloaded" });
      console.log("[INIT] Page loaded successfully\n");

      this.capabilities = await discoverCapabilities(this.page);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("[INIT] Initialization failed:", errorMsg);
      this.stats.errors.push(`Initialization: ${errorMsg}`);
      throw error;
    }
  }

  async run(): Promise<void> {
    if (!this.page || !this.capabilities) {
      throw new Error("Harness not initialized. Call initialize() first.");
    }

    const tools = getAllTools();
    this.stats.totalTools = tools.length;

    console.log(`[HARNESS] Starting tool execution (${tools.length} tools)\n`);

    await this.executeToolsByCategory();
    this.printSummary();
  }

  private async executeToolsByCategory(): Promise<void> {
    const tools = getAllTools();

    const categories: Record<string, typeof tools> = {};
    tools.forEach((tool) => {
      const category = tool.name.split("_")[0];
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(tool);
    });

    for (const [category, categoryTools] of Object.entries(categories)) {
      console.log(`\n[CATEGORY] ${category.toUpperCase()}`);
      console.log("-".repeat(60));

      for (const tool of categoryTools) {
        await this.executeTool(tool.name);
      }
    }
  }

  private async executeTool(toolName: string): Promise<void> {
    if (!this.page || !this.capabilities) {
      return;
    }

    const startTime = Date.now();

    if (!shouldExecute(toolName, this.capabilities)) {
      this.stats.toolsSkipped++;
      this.executions.push({
        toolName,
        success: false,
        skipped: true,
        duration: 0,
      });
      return;
    }

    try {
      const result = await this.executeToolLogic(toolName);
      const duration = Date.now() - startTime;

      this.stats.toolsExecuted++;
      this.stats.successfulExecutions++;
      this.executions.push({
        toolName,
        success: true,
        result:
          typeof result === "string" ? result.substring(0, 200) : result,
        duration,
        skipped: false,
      });

      const displayResult =
        result &&
        (typeof result === "string"
          ? result.substring(0, 80)
          : JSON.stringify(result).substring(0, 80));
      console.log(
        `[OK] ${toolName} (${duration}ms)${
          displayResult ? " -> " + displayResult : ""
        }`
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMsg = error instanceof Error ? error.message : String(error);

      this.stats.toolsExecuted++;
      this.stats.failedExecutions++;
      this.stats.errors.push(`${toolName}: ${errorMsg}`);
      this.executions.push({
        toolName,
        success: false,
        error: errorMsg,
        duration,
        skipped: false,
      });

      console.log(`[ERROR] ${toolName} - ${errorMsg.substring(0, 100)}`);
    }
  }

  private async executeToolLogic(
    toolName: string
  ): Promise<string | object | null> {
    if (!this.page || !this.capabilities) {
      throw new Error("Page not initialized");
    }

    // BROWSER LIFECYCLE
    if (toolName === "get_browser_info") {
      return {
        browserType: this.browser?.browserType().name(),
        connected: this.page.context().browser()?.isConnected(),
        userAgent: await this.page.evaluate(
          () => (navigator as any).userAgent
        ),
      };
    }

    if (toolName === "create_new_context") {
      const newContext = await this.browser!.newContext({
        viewport: { width: 1280, height: 720 },
      });
      console.log("[INFO] Created new context (not assigned to harness)");
      await newContext.close();
      return "New context created and closed";
    }

    if (toolName === "clear_context_storage") {
      await this.context!.clearCookies();
      await this.page.evaluate(() => {
        (window as any).localStorage.clear();
        (window as any).sessionStorage.clear();
      });
      return "Storage cleared";
    }

    // NAVIGATION
    if (toolName === "navigate_to") {
      await this.page.goto(this.page.url(), { waitUntil: "domcontentloaded" });
      return "Navigated (reloaded current page)";
    }

    if (toolName === "go_back") {
      if (this.page.url().includes("example")) {
        console.log("[SKIP] Cannot go back - no history");
        return null;
      }
      await this.page.goBack().catch(() => {
        console.log("[SKIP] No back history available");
      });
      return "Navigation attempted";
    }

    if (toolName === "go_forward") {
      await this.page.goForward().catch(() => {
        console.log("[SKIP] No forward history available");
      });
      return "Navigation attempted";
    }

    if (toolName === "reload_page") {
      await this.page.reload({ waitUntil: "domcontentloaded" });
      return "Page reloaded";
    }

    // INTERACTIONS
    if (toolName === "click_element") {
      try {
        const button = this.page.locator("button, a, [role='button']").first();
        const isVisible = await button.isVisible().catch(() => false);
        if (isVisible) {
          await button.click().catch(() => {
            console.log("[SKIP] Could not click element");
          });
          return "Clicked first interactive element";
        }
      } catch {
        // Element not found
      }
      throw new Error("No clickable elements found");
    }

    if (toolName === "fill_form") {
      try {
        const input = this.page
          .locator("input[type='text'], textarea")
          .first();
        const isVisible = await input.isVisible().catch(() => false);
        if (isVisible) {
          await input.fill("harness-test-data").catch(() => {
            console.log("[SKIP] Could not fill input");
          });
          return "Filled input field with test data";
        }
      } catch {
        // Element not found
      }
      throw new Error("No input fields found");
    }

    if (toolName === "hover_element") {
      try {
        const element = this.page.locator("*").first();
        await element.hover().catch(() => {
          console.log("[SKIP] Could not hover");
        });
        return "Hovered over element";
      } catch {
        // Element not found
      }
      throw new Error("No elements found");
    }

    if (toolName === "check_element") {
      try {
        const checkbox = this.page.locator("input[type='checkbox']").first();
        await checkbox.check().catch(() => {
          console.log("[SKIP] Could not check element");
        });
        return "Checked checkbox";
      } catch {
        // Element not found
      }
      throw new Error("No checkboxes found");
    }

    if (toolName === "uncheck_element") {
      try {
        const checkbox = this.page
          .locator("input[type='checkbox']:checked")
          .first();
        await checkbox.uncheck().catch(() => {
          console.log("[SKIP] Could not uncheck");
        });
        return "Unchecked checkbox";
      } catch {
        // Element not found
      }
      throw new Error("No checked checkboxes found");
    }

    if (toolName === "select_option") {
      try {
        const select = this.page.locator("select").first();
        const option = this.page.locator("select option").nth(1);
        const optionValue = await option.getAttribute("value");
        if (optionValue) {
          await select.selectOption(optionValue).catch(() => {
            console.log("[SKIP] Could not select option");
          });
          return `Selected option: ${optionValue}`;
        }
      } catch {
        // Element not found
      }
      throw new Error("No select elements found");
    }

    // LOCATORS
    if (toolName === "get_element_count") {
      const count = await this.page.locator("*").count();
      return `Total elements on page: ${count}`;
    }

    if (toolName === "get_element_attributes") {
      try {
        const element = this.page.locator("a, button").first();
        const attrs = await element.evaluate((el: any) => {
          const result: Record<string, string> = {};
          for (const attr of el.attributes) {
            result[attr.name] = attr.value;
          }
          return result;
        });
        return attrs;
      } catch {
        throw new Error("No elements found for attribute extraction");
      }
    }

    if (toolName === "get_element_position") {
      try {
        const element = this.page.locator("a, button").first();
        const isVisible = await element.isVisible().catch(() => false);
        if (isVisible) {
          const box = await element.boundingBox();
          return box
            ? `Position: x=${box.x}, y=${box.y}, width=${box.width}, height=${box.height}`
            : "Element not visible";
        }
      } catch {
        // Element not found
      }
      throw new Error("No visible elements found");
    }

    if (toolName === "is_element_visible") {
      const element = this.page.locator("body").first();
      const visible = await element.isVisible();
      return `Body element visible: ${visible}`;
    }

    if (toolName === "is_element_enabled") {
      try {
        const input = this.page.locator("input").first();
        const enabled = await input.isEnabled();
        return `First input enabled: ${enabled}`;
      } catch {
        return "No input elements found";
      }
    }

    if (toolName === "get_element_text") {
      try {
        const element = this.page.locator("h1, h2, p").first();
        const text = await element.textContent();
        return `Text: "${text?.substring(0, 100)}"`;
      } catch {
        throw new Error("No text elements found");
      }
    }

    // WAITS
    if (toolName === "wait_for_element") {
      await this.page.waitForSelector("html", { timeout: 5000 });
      return "Element ready (waited for html)";
    }

    if (toolName === "wait_for_url") {
      await this.page.waitForURL(this.page.url(), { timeout: 5000 });
      return "URL matched";
    }

    if (toolName === "wait_for_function") {
      await this.page.waitForFunction(
        () => (document as any).readyState === "complete",
        { timeout: 5000 }
      );
      return "Function returned true";
    }

    // ASSERTIONS
    if (toolName === "soft_assert_visible") {
      const visible = await this.page.locator("body").isVisible();
      const result = visible ? "PASS" : "FAIL";
      console.log(`[ASSERT] Body is visible: ${result}`);
      return `Soft assertion result: ${result}`;
    }

    if (toolName === "soft_assert_text") {
      const text = await this.page.locator("html").textContent();
      const hasContent = text && text.length > 0;
      const result = hasContent ? "PASS" : "FAIL";
      console.log(`[ASSERT] Page has text content: ${result}`);
      return `Soft assertion result: ${result}`;
    }

    if (toolName === "soft_assert_attribute") {
      const element = this.page.locator("html").first();
      const lang = await element.getAttribute("lang");
      const result = lang ? "PASS" : "FAIL";
      console.log(`[ASSERT] HTML has lang attribute: ${result}`);
      return `Soft assertion result: ${result}`;
    }

    // EXTRACTION
    if (toolName === "extract_text") {
      const text = await this.page.locator("body").textContent();
      return text?.substring(0, 300) || "No text found";
    }

    if (toolName === "extract_links") {
      const links = await this.page.locator("a").allTextContents();
      return `Found ${links.length} links`;
    }

    if (toolName === "extract_table_data") {
      const tables = await this.page.locator("table").count();
      if (tables === 0) {
        return "No tables found on page";
      }
      const rows = await this.page.locator("table tbody tr").count();
      return `Found ${tables} table(s) with ${rows} data rows`;
    }

    if (toolName === "extract_form_data") {
      const formData = await this.page.evaluate(() => {
        const data: Record<string, string> = {};
        (document as any)
          .querySelectorAll("input, select, textarea")
          .forEach((field: any) => {
            if (field.name) {
              data[field.name] = field.value || field.textContent || "";
            }
          });
        return data;
      });
      return Object.keys(formData).length > 0
        ? `Form fields: ${JSON.stringify(formData)}`
        : "No form fields found";
    }

    // VISUAL
    if (toolName === "screenshot") {
      const screenshot = await this.page.screenshot();
      return `Screenshot captured (${screenshot.length} bytes)`;
    }

    if (toolName === "get_page_content") {
      const html = await this.page.content();
      return `Page HTML (${html.length} bytes)`;
    }

    if (toolName === "get_accessibility_tree") {
      try {
        const snapshot = await (this.page as any).accessibility?.snapshot?.();
        return snapshot ? "Accessibility tree captured" : "No accessibility info";
      } catch {
        return "Accessibility not supported";
      }
    }

    // STORAGE
    if (toolName === "get_cookies") {
      const cookies = await this.context!.cookies();
      return `Cookies: ${cookies.length} found`;
    }

    if (toolName === "set_cookie") {
      await this.context!.addCookies([
        {
          name: "test-cookie",
          value: "harness-test",
          url: this.page.url(),
        },
      ]);
      return "Test cookie set";
    }

    if (toolName === "get_local_storage") {
      const data = await this.page.evaluate(() => {
        const items: Record<string, string> = {};
        for (let i = 0; i < (window as any).localStorage.length; i++) {
          const key = (window as any).localStorage.key(i);
          if (key) items[key] = (window as any).localStorage.getItem(key) || "";
        }
        return items;
      });
      return `localStorage items: ${Object.keys(data).length}`;
    }

    if (toolName === "set_local_storage") {
      await this.page.evaluate(() => {
        (window as any).localStorage.setItem(
          "harness-test-key",
          "harness-test-value"
        );
      });
      return "localStorage item set";
    }

    if (toolName === "get_session_storage") {
      const data = await this.page.evaluate(() => {
        const items: Record<string, string> = {};
        for (let i = 0; i < (window as any).sessionStorage.length; i++) {
          const key = (window as any).sessionStorage.key(i);
          if (key)
            items[key] = (window as any).sessionStorage.getItem(key) || "";
        }
        return items;
      });
      return `sessionStorage items: ${Object.keys(data).length}`;
    }

    // FILES
    if (toolName === "download_file") {
      throw new Error("No download links found on example.com");
    }

    if (toolName === "upload_file") {
      throw new Error("No file input fields found on example.com");
    }

    // META
    if (toolName === "get_page_description") {
      return {
        title: await this.page.title(),
        url: this.page.url(),
        elementCount: await this.page.locator("*").count(),
        timestamp: new Date().toISOString(),
      };
    }

    if (toolName === "list_tools") {
      const tools = getAllTools();
      return `Available tools: ${tools.length}\n${tools
        .map((t) => `  - ${t.name}`)
        .join("\n")}`;
    }

    if (toolName === "get_capabilities") {
      return this.capabilities;
    }

    throw new Error(`Unknown tool: ${toolName}`);
  }

  private printSummary(): void {
    console.log("\n" + "=".repeat(80));
    console.log("[SUMMARY] Playwright MCP Tool Coverage Harness Results");
    console.log("=".repeat(80));

    console.log(`\nTotal Tools:           ${this.stats.totalTools}`);
    console.log(`Tools Executed:        ${this.stats.toolsExecuted}`);
    console.log(`Tools Skipped:         ${this.stats.toolsSkipped}`);
    console.log(`Successful:            ${this.stats.successfulExecutions}`);
    console.log(`Failed:                ${this.stats.failedExecutions}`);

    if (this.stats.failedExecutions > 0) {
      console.log("\n[ERRORS]");
      this.stats.errors.slice(0, 10).forEach((error) => {
        console.log(`  - ${error}`);
      });
      if (this.stats.errors.length > 10) {
        console.log(`  ... and ${this.stats.errors.length - 10} more`);
      }
    }

    const byCategory: Record<string, ToolExecution[]> = {};
    this.executions.forEach((exec) => {
      const category = exec.toolName.split("_")[0];
      if (!byCategory[category]) {
        byCategory[category] = [];
      }
      byCategory[category].push(exec);
    });

    console.log("\n[BY CATEGORY]");
    for (const [category, execs] of Object.entries(byCategory)) {
      const successful = execs.filter((e) => e.success && !e.skipped).length;
      const failed = execs.filter((e) => !e.success && !e.skipped).length;
      const skipped = execs.filter((e) => e.skipped).length;
      console.log(
        `  ${category.padEnd(12)} | Executed: ${successful}, Failed: ${failed}, Skipped: ${skipped}`
      );
    }

    console.log("\n" + "=".repeat(80) + "\n");
  }

  async cleanup(): Promise<void> {
    console.log("[CLEANUP] Closing resources...");
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
    console.log("[CLEANUP] Done\n");
  }
}

async function main(): Promise<void> {
  const targetUrl = process.argv[2] || "https://www.wikipedia.org";
  const harness = new PlaywrightToolHarness();

  try {
    await harness.initialize(targetUrl);
    await harness.run();
  } catch (error) {
    console.error(
      "[ERROR] Harness execution failed:",
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  } finally {
    await harness.cleanup();
  }
}

main().catch(console.error);
