import { MCPAdapter } from "@langchain/mcp-adapters";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.join(__dirname, "server.js");

let mcpAdapter;

function getMCPAdapter() {
  if (!mcpAdapter) {
    const childEnv = Object.fromEntries(
      Object.entries(process.env).filter(
        ([, value]) => typeof value === "string"
      )
    );

    mcpAdapter = new MCPAdapter({
      servers: {
        automate: {
          transport: "stdio",
          command: process.execPath,
          args: [serverPath],
          env: childEnv,
        },
      },
    });
  }

  return mcpAdapter;
}

export async function getMCPTools() {
  const tools = await getMCPAdapter().listTools();

  console.log(
    "Loaded MCP tools:",
    tools.map((tool) => tool.name)
  );

  return tools;
}

export async function closeMCPAdapter() {
  if (mcpAdapter) {
    await mcpAdapter.close();
  }
}
