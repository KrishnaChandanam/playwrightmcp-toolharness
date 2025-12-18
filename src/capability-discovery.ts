/**
 * Capability Discovery Module
 *
 * Auto-detects page features to determine which MCP tools can safely execute.
 * This ensures tools only run against pages that support them, preventing failures.
 */

import { Page } from "playwright";

export interface PageCapabilities {
  hasClickableElements: boolean;
  hasInputFields: boolean;
  hasLinks: boolean;
  hasImages: boolean;
  hasButtons: boolean;
  supportsDownloads: boolean;
  hasIframes: boolean;
  hasFormFields: boolean;
  hasDynamicContent: boolean;
  pageTitle: string;
  pageUrl: string;
  elementCount: number;
}

/**
 * Discovers page capabilities without modifying page state
 */
export async function discoverCapabilities(
  page: Page
): Promise<PageCapabilities> {
  console.log("[CAPABILITY] Discovering page features...");

  try {
    // Get basic page info
    const title = await page.title();
    const url = page.url();

    // Count total elements (indicates complexity)
    const elementCount = await page.locator("*").count();

    // Check for interactive elements
    const clickableCount = await page.locator("button, a, [role='button']").count();
    const inputCount = await page.locator("input, textarea, select").count();
    const linkCount = await page.locator("a").count();
    const imageCount = await page.locator("img").count();
    const buttonCount = await page.locator("button").count();
    const iframeCount = await page.locator("iframe").count();
    const formCount = await page.locator("form").count();

    // Detect download capability (look for download links)
    const hasDownloadLinks = await page
      .locator("[download], a[href*='download']")
      .count()
      .then((count) => count > 0);

    // Detect dynamic content indicators (common JS frameworks)
    const hasDynamic = await page.evaluate(() => {
      const html = document.documentElement.innerHTML;
      return (
        html.includes("react") ||
        html.includes("angular") ||
        html.includes("vue") ||
        html.includes("data-react") ||
        html.includes("data-angular")
      );
    });

    const capabilities: PageCapabilities = {
      hasClickableElements: clickableCount > 0,
      hasInputFields: inputCount > 0,
      hasLinks: linkCount > 0,
      hasImages: imageCount > 0,
      hasButtons: buttonCount > 0,
      supportsDownloads: hasDownloadLinks,
      hasIframes: iframeCount > 0,
      hasFormFields: formCount > 0,
      hasDynamicContent: hasDynamic,
      pageTitle: title,
      pageUrl: url,
      elementCount,
    };

    console.log(
      "[CAPABILITY] Discovered:",
      JSON.stringify(
        {
          ...capabilities,
          elementCount: `${elementCount} total elements`,
        },
        null,
        2
      )
    );

    return capabilities;
  } catch (error) {
    console.error(
      "[CAPABILITY] Error discovering capabilities:",
      error instanceof Error ? error.message : String(error)
    );
    return {
      hasClickableElements: false,
      hasInputFields: false,
      hasLinks: false,
      hasImages: false,
      hasButtons: false,
      supportsDownloads: false,
      hasIframes: false,
      hasFormFields: false,
      hasDynamicContent: false,
      pageTitle: "",
      pageUrl: page.url(),
      elementCount: 0,
    };
  }
}

/**
 * Guards tool execution based on capabilities
 */
export function shouldExecute(
  toolName: string,
  capabilities: PageCapabilities
): boolean {
  const requirements: Record<string, (c: PageCapabilities) => boolean> = {
    click_element: (c) => c.hasClickableElements,
    fill_form: (c) => c.hasInputFields,
    click_link: (c) => c.hasLinks,
    hover_element: (c) => c.hasClickableElements,
    screenshot: () => true, // Always available
    get_page_content: () => true,
    extract_text: () => true,
    get_cookies: () => true,
    set_storage: () => true,
    check_element: (c) => c.hasClickableElements,
    uncheck_element: (c) => c.hasClickableElements,
    select_option: (c) => c.hasFormFields,
    wait_for_element: () => true,
    get_element_attributes: () => true,
    get_element_position: () => true,
    soft_assert_visible: () => true,
    soft_assert_text: () => true,
    get_page_description: () => true,
    list_tools: () => true,
    get_capabilities: () => true,
  };

  const required = requirements[toolName];
  const canExecute = required ? required(capabilities) : true;

  if (!canExecute) {
    console.log(
      `[SKIP] ${toolName} - Page does not support required capability`
    );
  }

  return canExecute;
}
