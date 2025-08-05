import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import {
  type MermaidRenderer,
  type RenderResult,
  createMermaidRenderer,
} from "mermaid-isomorphic";

// Cache the renderer to avoid creating a new one every time.
let renderer: MermaidRenderer;

/**
 * Ref:
 * - https://github.com/mermaid-js/mermaid-cli/blob/master/src/index.js
 * - https://github.com/remcohaszing/mermaid-isomorphic
 * @returns
 */
export async function renderMermaid(
  mermaid: string,
  theme = "default",
  backgroundColor = "white",
): Promise<RenderResult> {
  if (!renderer) {
    renderer = createMermaidRenderer({
      launchOptions: {
        headless: true,
        args: [
          '--force-device-scale-factor=1', // Standard scale, we'll handle sizing manually
          '--disable-dev-shm-usage', 
          '--no-sandbox',
          '--disable-web-security',
          '--window-size=6000,4500', // Huge window for high resolution
          '--disable-features=VizDisplayCompositor'
        ],
        timeout: 60000,
        slowMo: 0
      }
    });
  }
  
  // CSS for ultra-high resolution rendering
  const cssContent = `
    body { 
      margin: 0; 
      padding: 40px;
      overflow: visible;
      zoom: 1;
    }
    svg { 
      background: ${backgroundColor}; 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: block;
      width: 6000px !important;
      height: 4500px !important;
      viewBox: none !important;
    }
    .node rect, .node circle, .node ellipse, .node polygon {
      stroke-width: 1.5px;
    }
    /* Font sizes without color overrides to preserve Mermaid styling */
    text {
      font-size: 32px;
      font-weight: 600;
      text-rendering: optimizeLegibility;
    }
    .nodeLabel {
      font-size: 32px;
      font-weight: 600;
    }
    .edgeLabel {
      font-size: 28px;
      font-weight: 500;
    }
  `;
  const cssTmpPath = path.join(os.tmpdir(), "mermaid-tmp-css.css");
  fs.writeFileSync(cssTmpPath, cssContent);

  const r = await renderer([mermaid], {
    screenshot: true,
    css: cssTmpPath,
    mermaidConfig: {
      // biome-ignore lint/suspicious/noExplicitAny: <explanation>
      theme: theme as any,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: 32, // Much larger base font size
      flowchart: {
        htmlLabels: true, // HTML labels for better readability
        curve: 'basis',
        nodeSpacing: 50,
        rankSpacing: 80,
        padding: 20
      }
    },
    containerStyle: {
      width: '6000px', // Match the browser window width exactly
      height: '4500px', // Match the browser window height exactly
      overflow: 'visible'
    }
  });
  const r0 = r[0] as PromiseSettledResult<RenderResult>;
  return r0.status === "fulfilled" ? r0.value : Promise.reject(r0.reason);
}
