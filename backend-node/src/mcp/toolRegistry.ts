import { z } from "zod";

export type McpTool = {
  name: string;
  description: string;
  inputSchema: z.ZodTypeAny;
  outputSchema: z.ZodTypeAny;
  handler: (input: unknown) => Promise<unknown>;
};

const tools = new Map<string, McpTool>();

export function registerTool(tool: McpTool) {
  tools.set(tool.name, tool);
}

export function listTools() {
  return Array.from(tools.values()).map(({ name, description, inputSchema, outputSchema }) => ({
    name,
    description,
    inputSchema,
    outputSchema
  }));
}

export async function invokeTool<T = unknown>(name: string, input: unknown): Promise<T> {
  const tool = tools.get(name);
  if (!tool) throw new Error(`MCP tool not found: ${name}`);
  const parsed = tool.inputSchema.parse(input);
  const result = await tool.handler(parsed);
  return tool.outputSchema.parse(result) as T;
}

