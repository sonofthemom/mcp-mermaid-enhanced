# <img src="https://mermaid.js.org/favicon.svg" height="24"/> MCP Mermaid Enhanced ![](https://badge.mcpx.dev?type=server 'MCP Server')

An enhanced version of [mcp-mermaid](https://github.com/hustcc/mcp-mermaid) with automatic file saving and high-resolution output support.

Generate <img src="https://mermaid.js.org/favicon.svg" height="14"/> [mermaid](https://mermaid.js.org/) diagrams with AI MCP dynamically, now with automatic file saving and ultra-high resolution support for better readability.


## ✨ Features

**Core Features:**
- Fully support all features and syntax of `Mermaid`
- Support configuration of `backgroundColor` and `theme` for rich style configurations
- Support exporting to `png`, `svg`, and `mermaid` formats

**🆕 Enhanced Features:**
- **Automatic File Saving**: PNG and SVG files are automatically saved to disk with timestamps
- **High Resolution Output**: PNG files render at up to 6000x4500px canvas (actual size depends on diagram)
- **Smart Naming**: Auto-generated filenames with timestamps (e.g., `mermaid-1754402813515.png`)
- **Custom Save Paths**: Optional `saveToFile` parameter to specify custom output location
- **Better Text Rendering**: Large font sizes (32px) optimized for readability on complex diagrams
- **Fixed SVG Colors**: Proper contrast between text and background colors in SVG output
- **No Console Output**: PNG/SVG files save directly to disk, only file paths are returned

<img width="720" alt="mcp-mermaid" src="https://mermaid.js.org/header.png" />


## 🤖 Usage

### API Parameters

The `generate_mermaid_diagram` tool accepts the following parameters:

```typescript
{
  mermaid: string;         // Required: Mermaid diagram syntax
  theme?: string;          // Optional: "default" | "base" | "forest" | "dark" | "neutral"
  backgroundColor?: string; // Optional: Background color (default: "white")
  outputType?: string;     // Optional: "png" | "svg" | "mermaid" (default: "png")
  saveToFile?: string;     // Optional: Custom file path for saving output
}
```

### Example Usage

```javascript
// Basic usage - auto-saves as mermaid-timestamp.png
generate_mermaid_diagram({
  mermaid: "graph TD; A-->B; B-->C;"
})
// Output: "PNG diagram saved to: /path/to/mermaid-1754402813515.png"

// Custom filename and theme
generate_mermaid_diagram({
  mermaid: "graph TD; A-->B; B-->C;",
  theme: "forest",
  saveToFile: "./diagrams/my-flowchart.png"
})
// Output: "PNG diagram saved to: /path/to/diagrams/my-flowchart.png"

// SVG output with dark theme
generate_mermaid_diagram({
  mermaid: "graph TD; A-->B;",
  outputType: "svg",
  theme: "dark",
  backgroundColor: "#1a1a1a"
})
// Output: "SVG diagram saved to: /path/to/mermaid-1754402813516.svg"

// Get mermaid syntax only (no file saved)
generate_mermaid_diagram({
  mermaid: "graph TD; A-->B;",
  outputType: "mermaid"
})
// Output: Returns the mermaid syntax as text
```

### Requirements

- Node.js 18 or higher
- npm or yarn
- Chromium browser (automatically installed by Playwright during npm install)

### Installation

#### 1. Clone the repository

```bash
git clone https://github.com/sonofthemom/mcp-mermaid-enhanced.git
cd mcp-mermaid-enhanced
```

#### 2. Install dependencies and build

```bash
npm install
npm run build
```

**Note:** During `npm install`, Playwright will download Chromium browser. This requires sudo permissions on some systems. If you encounter permission errors, you may need to run with sudo or follow [Playwright's installation guide](https://playwright.dev/docs/cli#install-system-dependencies).

#### 3. Configure your MCP client

To use with Desktop apps like Claude Code, VSCode, Cline, Cherry Studio, add the MCP server config:

**For Claude Code** (in `~/.config/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "mcp-mermaid-enhanced": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-mermaid-enhanced/build/index.js"]
    }
  }
}
```

**Example configuration:**

```json
{
  "mcpServers": {
    "mcp-mermaid-enhanced": {
      "command": "node",
      "args": ["/home/user/mcp-mermaid-enhanced/build/index.js"]
    }
  }
}
```

**Important notes:**
- Use absolute paths, not relative paths
- The path should point to `build/index.js` after running `npm run build`
- The server name `"mcp-mermaid-enhanced"` can be changed to any name you prefer
- If you have other MCP servers configured, add this one to the existing `mcpServers` object

#### 4. Restart your MCP client

After updating the configuration, restart your MCP client (Claude Code, VSCode, etc.) to load the new server.

Also, you can use it on aliyun, modelscope, glama.ai, smithery.ai or others with HTTP, SSE Protocol.


## 🚰 Run with SSE or Streamable transport

After building the project, you can run the server with your preferred transport option:

```bash
# For SSE transport (default endpoint: /sse)
node build/index.js -t sse

# For Streamable transport with custom endpoint
node build/index.js -t streamable
```

Or install globally from the cloned repository:

```bash
npm install -g .
mcp-mermaid-enhanced -t sse
```

Then you can access the server at:
- SSE transport: `http://localhost:3033/sse`
- Streamable transport: `http://localhost:3033/mcp`


## 🎮 CLI Options

You can also use the following CLI options when running the MCP server. Command options by run cli with `-h`.

```plain
MCP Mermaid CLI

Options:
  --transport, -t  Specify the transport protocol: "stdio", "sse", or "streamable" (default: "stdio")
  --port, -p       Specify the port for SSE or streamable transport (default: 3033)
  --endpoint, -e   Specify the endpoint for the transport:
                    - For SSE: default is "/sse"
                    - For streamable: default is "/mcp"
  --help, -h       Show this help message
```


## 🔨 Development

Install dependencies:

```bash
npm install
```

Build the server:

```bash
npm run build
```

Start the MCP server:

```bash
npm run start
```

## 🐛 Troubleshooting

**Issue: "Cannot find module" error**
- Make sure you've run `npm run build` after cloning
- Verify the path in your MCP configuration points to `build/index.js`

**Issue: "Permission denied" during npm install**
- Playwright requires sudo to install browser dependencies
- Run: `sudo npm install` or follow Playwright's manual installation

**Issue: Diagrams not saving**
- Check write permissions in the current directory
- Ensure the output directory exists when using custom paths

**Issue: Low resolution output**
- This shouldn't happen with the enhanced version
- Check that you're using the correct server (not the original mcp-mermaid)


## 🎯 What's Different from Original

This enhanced version includes several improvements over the original [mcp-mermaid](https://github.com/hustcc/mcp-mermaid):

1. **File Output by Default**: PNG and SVG files are automatically saved to disk, making them easy to use in documentation
2. **High Resolution**: Diagrams render with a 6000x4500px canvas for crystal-clear text on complex diagrams
3. **Enhanced Text Rendering**: 32px font size ensures readability even on detailed flowcharts
4. **Smart File Naming**: Automatic timestamp-based filenames when no custom path is specified
5. **Fixed SVG Issues**: Removed CSS color overrides that caused text visibility problems
6. **Console-Friendly**: Returns only file paths instead of base64 data, perfect for Claude Code and other CLI tools

## 🙏 Credits

This project is based on the excellent work by [@hustcc](https://github.com/hustcc) on [mcp-mermaid](https://github.com/hustcc/mcp-mermaid).

## 📄 License

MIT
