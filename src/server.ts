import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  startHTTPStreamableServer,
  startSSEMcpServer,
  startStdioMcpServer,
} from "./services";
import { schema, tool } from "./tools";
import { renderMermaid } from "./utils";
import { createServerCleanup } from "./utils/cleanupHelpers";
import { Logger } from "./utils/logger";
import { shutdownManager } from "./utils/shutdownManager";

/**
 * Creates and configures an MCP server for mermaid generation.
 */
export function createServer(): Server {
  const server = new Server(
    {
      name: "mcp-mermaid",
      version: "0.1.3",
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  setupToolHandlers(server);

  server.onerror = (error) => Logger.error("MCP Error", error);

  // Register server cleanup with shutdown manager
  shutdownManager.registerCleanup(createServerCleanup(server));

  return server;
}

/**
 * Sets up tool handlers for the MCP server.
 */
function setupToolHandlers(server: Server): void {
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [tool],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === tool.name) {
      try {
        const args = request.params.arguments || {};
        // Use safeParse instead of parse and try-catch.
        const result = schema.safeParse(args);
        if (!result.success) {
          throw new McpError(
            ErrorCode.InvalidParams,
            `Invalid parameters: ${result.error.message}`,
          );
        }

        const { mermaid, theme, backgroundColor, outputType = "png", saveToFile } = args;
        const { id, svg, screenshot } = await renderMermaid(
          mermaid as string,
          theme as string,
          backgroundColor as string,
        );

        // For PNG and SVG, save to file by default or use provided path
        if (outputType === "png" || outputType === "svg") {
          const extension = outputType === "png" ? "png" : "svg";
          const defaultFileName = `mermaid-${Date.now()}.${extension}`;
          const filePath = path.resolve(saveToFile as string || defaultFileName);
          const dir = path.dirname(filePath);
          
          // Ensure directory exists
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }

          if (outputType === "png" && screenshot) {
            fs.writeFileSync(filePath, screenshot);
            return {
              content: [
                {
                  type: "text",
                  text: `PNG diagram saved to: ${filePath}`,
                },
              ],
            };
          } else if (outputType === "svg") {
            fs.writeFileSync(filePath, svg);
            return {
              content: [
                {
                  type: "text",
                  text: `SVG diagram saved to: ${filePath}`,
                },
              ],
            };
          }
        }

        // Save to file if explicitly requested for mermaid format
        if (saveToFile && outputType === "mermaid") {
          const filePath = path.resolve(saveToFile as string);
          const dir = path.dirname(filePath);
          
          // Ensure directory exists
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }

          fs.writeFileSync(filePath, mermaid as string);
          return {
            content: [
              {
                type: "text",
                text: `Mermaid diagram saved to: ${filePath}`,
              },
            ],
          };
        }

        if (outputType === "mermaid") {
          return {
            content: [
              {
                type: "text",
                text: mermaid,
              },
            ],
          };
        }
        if (outputType === "svg") {
          return {
            content: [
              {
                type: "text",
                text: svg,
              },
            ],
          };
        }
        return {
          content: [
            {
              type: "image",
              data: screenshot?.toString("base64"),
              mimeType: "image/png",
            },
          ],
        };
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
      } catch (error: any) {
        if (error instanceof McpError) throw error;
        throw new McpError(
          ErrorCode.InternalError,
          `Failed to generate mermaid: ${error?.message || "Unknown error."}`,
        );
      }
    } else {
      throw new McpError(
        ErrorCode.MethodNotFound,
        `Unknown tool: ${request.params.name}.`,
      );
    }
  });
}

/**
 * Runs the server with stdio transport.
 */
export async function runStdioServer(): Promise<void> {
  const server = createServer();
  await startStdioMcpServer(server);
}

/**
 * Runs the server with SSE transport.
 */
export async function runSSEServer(
  endpoint = "/sse",
  port = 3033,
): Promise<void> {
  const server = createServer();
  await startSSEMcpServer(server, endpoint, port);
}

/**
 * Runs the server with HTTP streamable transport.
 */
export async function runHTTPStreamableServer(
  endpoint = "/mcp",
  port = 3033,
): Promise<void> {
  await startHTTPStreamableServer(createServer, endpoint, port);
}
