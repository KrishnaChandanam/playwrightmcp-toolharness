/**
 * MCP Tool Definitions
 *
 * Comprehensive Playwright tool suite demonstrating all major categories:
 * - Browser & context lifecycle
 * - Navigation & page management
 * - User interactions (guarded)
 * - Locators & element queries
 * - Assertions & validation
 * - Data extraction
 * - Screenshots & debugging
 * - Storage & cookies
 * - File handling & downloads
 * - MCP meta tools
 */

/**
 * Tool type definition (JSON Schema format for MCP)
 */
interface Tool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, unknown>;
    required: string[];
  };
}

/**
 * BROWSER & CONTEXT LIFECYCLE TOOLS
 */

export function createBrowserLifecycleTools(): Tool[] {
  return [
    {
      name: "get_browser_info",
      description:
        "Retrieves information about the browser instance, including type, version, and process ID",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "create_new_context",
      description:
        "Creates a new browser context with optional isolation (cookies, storage, device emulation)",
      inputSchema: {
        type: "object",
        properties: {
          device_emulation: {
            type: "string",
            enum: ["mobile", "tablet", "desktop"],
            description: "Optional device type to emulate",
          },
        },
        required: [],
      },
    },
    {
      name: "clear_context_storage",
      description:
        "Clears all storage (cookies, localStorage, sessionStorage) from the current context",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  ];
}

/**
 * PAGE NAVIGATION & LIFECYCLE TOOLS
 */

export function createNavigationTools(): Tool[] {
  return [
    {
      name: "navigate_to",
      description: "Navigates to a specified URL and waits for page load",
      inputSchema: {
        type: "object",
        properties: {
          url: {
            type: "string",
            description: "The URL to navigate to",
          },
          wait_until: {
            type: "string",
            enum: ["load", "domcontentloaded", "networkidle"],
            description: "Wait strategy",
          },
        },
        required: ["url"],
      },
    },
    {
      name: "go_back",
      description: "Navigates backward in browser history",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "go_forward",
      description: "Navigates forward in browser history",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "reload_page",
      description: "Reloads the current page",
      inputSchema: {
        type: "object",
        properties: {
          hard_reload: {
            type: "boolean",
            description: "Force reload bypassing cache",
          },
        },
        required: [],
      },
    },
  ];
}

/**
 * USER INTERACTION TOOLS (guarded against unsupported elements)
 */

export function createInteractionTools(): Tool[] {
  return [
    {
      name: "click_element",
      description:
        "Clicks an element by CSS selector. Guarded: only executes if clickable elements exist",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of the element to click",
          },
          button: {
            type: "string",
            enum: ["left", "right", "middle"],
            description: "Mouse button to use",
          },
          modifiers: {
            type: "array",
            items: { type: "string" },
            description: "Keyboard modifiers (Shift, Control, Alt, Meta)",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "fill_form",
      description:
        "Fills form field(s) with text. Guarded: only executes if input fields exist",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of the input field",
          },
          text: {
            type: "string",
            description: "Text to fill",
          },
          clear_first: {
            type: "boolean",
            description: "Clear existing content first",
          },
        },
        required: ["selector", "text"],
      },
    },
    {
      name: "hover_element",
      description:
        "Hovers over an element. Guarded: only executes if elements exist",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of the element to hover",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "check_element",
      description: "Checks a checkbox or radio button",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of the checkbox/radio",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "uncheck_element",
      description: "Unchecks a checkbox",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of the checkbox",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "select_option",
      description: "Selects an option in a dropdown/select element",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of the select element",
          },
          option_value: {
            type: "string",
            description: "Value or label of option to select",
          },
        },
        required: ["selector", "option_value"],
      },
    },
  ];
}

/**
 * LOCATOR & QUERY TOOLS
 */

export function createLocatorTools(): Tool[] {
  return [
    {
      name: "get_element_count",
      description: "Returns count of elements matching a selector",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "get_element_attributes",
      description: "Gets attributes of the first element matching selector",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
          attribute_names: {
            type: "array",
            items: { type: "string" },
            description: "Optional: specific attributes to retrieve",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "get_element_position",
      description: "Gets the position and size of an element",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "is_element_visible",
      description: "Checks if an element is visible on the page",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "is_element_enabled",
      description: "Checks if an element is enabled (not disabled)",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "get_element_text",
      description: "Gets the text content of an element",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
        },
        required: ["selector"],
      },
    },
  ];
}

/**
 * WAIT & POLLING TOOLS
 */

export function createWaitTools(): Tool[] {
  return [
    {
      name: "wait_for_element",
      description:
        "Waits for an element to appear in the DOM (up to 30 seconds)",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector of element to wait for",
          },
          timeout_ms: {
            type: "number",
            description: "Timeout in milliseconds (default: 30000)",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "wait_for_url",
      description: "Waits for the URL to match a pattern",
      inputSchema: {
        type: "object",
        properties: {
          url_pattern: {
            type: "string",
            description: "URL or regex pattern to match",
          },
          timeout_ms: {
            type: "number",
            description: "Timeout in milliseconds",
          },
        },
        required: ["url_pattern"],
      },
    },
    {
      name: "wait_for_function",
      description:
        "Waits for a JavaScript function to return true (polling)",
      inputSchema: {
        type: "object",
        properties: {
          function_code: {
            type: "string",
            description: "JavaScript function body (should return boolean)",
          },
          timeout_ms: {
            type: "number",
            description: "Timeout in milliseconds",
          },
        },
        required: ["function_code"],
      },
    },
  ];
}

/**
 * ASSERTION & VALIDATION TOOLS (soft assertions, not hard failures)
 */

export function createAssertionTools(): Tool[] {
  return [
    {
      name: "soft_assert_visible",
      description:
        "Soft assertion: checks if element is visible (logs result, does not fail)",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
          assertion_name: {
            type: "string",
            description: "Human-readable name for this assertion",
          },
        },
        required: ["selector"],
      },
    },
    {
      name: "soft_assert_text",
      description:
        "Soft assertion: checks if element contains expected text (logs result, does not fail)",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
          expected_text: {
            type: "string",
            description: "Text to verify",
          },
          assertion_name: {
            type: "string",
            description: "Human-readable name for this assertion",
          },
        },
        required: ["selector", "expected_text"],
      },
    },
    {
      name: "soft_assert_attribute",
      description:
        "Soft assertion: checks element attribute value (logs result, does not fail)",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "CSS selector",
          },
          attribute: {
            type: "string",
            description: "Attribute name to check",
          },
          expected_value: {
            type: "string",
            description: "Expected attribute value",
          },
          assertion_name: {
            type: "string",
            description: "Human-readable name for this assertion",
          },
        },
        required: ["selector", "attribute", "expected_value"],
      },
    },
  ];
}

/**
 * DATA EXTRACTION TOOLS
 */

export function createExtractionTools(): Tool[] {
  return [
    {
      name: "extract_text",
      description: "Extracts all text content from a selector or page",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "Optional: CSS selector to scope extraction",
          },
          max_length: {
            type: "number",
            description: "Optional: truncate text to this length",
          },
        },
        required: [],
      },
    },
    {
      name: "extract_links",
      description: "Extracts all links (href values) from page or selector",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "Optional: scope to specific container",
          },
        },
        required: [],
      },
    },
    {
      name: "extract_table_data",
      description:
        "Extracts data from HTML tables as structured JSON (rows/columns)",
      inputSchema: {
        type: "object",
        properties: {
          table_selector: {
            type: "string",
            description: "CSS selector for the table",
          },
        },
        required: ["table_selector"],
      },
    },
    {
      name: "extract_form_data",
      description: "Extracts current values from all form fields",
      inputSchema: {
        type: "object",
        properties: {
          form_selector: {
            type: "string",
            description: "Optional: CSS selector for specific form",
          },
        },
        required: [],
      },
    },
  ];
}

/**
 * SCREENSHOT & VISUAL TOOLS
 */

export function createVisualTools(): Tool[] {
  return [
    {
      name: "screenshot",
      description:
        "Takes a screenshot of the current page or element, returns as base64",
      inputSchema: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description: "Optional: screenshot specific element only",
          },
          full_page: {
            type: "boolean",
            description: "Capture full page including off-screen content",
          },
        },
        required: [],
      },
    },
    {
      name: "get_page_content",
      description: "Gets full HTML source of the page",
      inputSchema: {
        type: "object",
        properties: {
          max_length: {
            type: "number",
            description: "Optional: truncate to this length",
          },
        },
        required: [],
      },
    },
    {
      name: "get_accessibility_tree",
      description: "Gets the accessibility tree/semantic structure of page",
      inputSchema: {
        type: "object",
        properties: {
          max_depth: {
            type: "number",
            description: "Max nesting depth in tree",
          },
        },
        required: [],
      },
    },
  ];
}

/**
 * STORAGE & COOKIES TOOLS
 */

export function createStorageTools(): Tool[] {
  return [
    {
      name: "get_cookies",
      description: "Retrieves all cookies from the current context",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "set_cookie",
      description: "Sets a cookie in the current context",
      inputSchema: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Cookie name",
          },
          value: {
            type: "string",
            description: "Cookie value",
          },
          domain: {
            type: "string",
            description: "Cookie domain",
          },
          path: {
            type: "string",
            description: "Cookie path",
          },
        },
        required: ["name", "value", "domain"],
      },
    },
    {
      name: "get_local_storage",
      description: "Retrieves all localStorage entries",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "set_local_storage",
      description: "Sets a localStorage entry",
      inputSchema: {
        type: "object",
        properties: {
          key: {
            type: "string",
            description: "Storage key",
          },
          value: {
            type: "string",
            description: "Storage value (will be JSON stringified if needed)",
          },
        },
        required: ["key", "value"],
      },
    },
    {
      name: "get_session_storage",
      description: "Retrieves all sessionStorage entries",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  ];
}

/**
 * FILE & DOWNLOAD HANDLING TOOLS (capability-checked)
 */

export function createFileTools(): Tool[] {
  return [
    {
      name: "download_file",
      description:
        "Initiates file download (capability-checked: only if download links exist)",
      inputSchema: {
        type: "object",
        properties: {
          link_selector: {
            type: "string",
            description: "CSS selector of download link",
          },
          timeout_ms: {
            type: "number",
            description: "Timeout for download in milliseconds",
          },
        },
        required: ["link_selector"],
      },
    },
    {
      name: "upload_file",
      description:
        "Uploads a file via file input field (capability-checked: only if file inputs exist)",
      inputSchema: {
        type: "object",
        properties: {
          input_selector: {
            type: "string",
            description: "CSS selector of file input",
          },
          file_path: {
            type: "string",
            description: "Path to file to upload",
          },
        },
        required: ["input_selector", "file_path"],
      },
    },
  ];
}

/**
 * MCP META & CAPABILITY TOOLS
 */

export function createMetaTools(): Tool[] {
  return [
    {
      name: "get_page_description",
      description:
        "Returns structured description of the current page (title, URL, element count, etc.)",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "list_tools",
      description:
        "Lists all available Playwright MCP tools and their descriptions",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "get_capabilities",
      description:
        "Returns detailed capability discovery results for current page",
      inputSchema: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  ];
}

/**
 * Aggregates all tools into a single registry
 */
export function getAllTools(): Tool[] {
  return [
    ...createBrowserLifecycleTools(),
    ...createNavigationTools(),
    ...createInteractionTools(),
    ...createLocatorTools(),
    ...createWaitTools(),
    ...createAssertionTools(),
    ...createExtractionTools(),
    ...createVisualTools(),
    ...createStorageTools(),
    ...createFileTools(),
    ...createMetaTools(),
  ];
}
