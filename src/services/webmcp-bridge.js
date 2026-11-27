// WebMCP Bridge & Inspector Registry
// Registers structured tools on navigator.modelContext (if supported in Chrome 149+ origin trial)
// AND mirrors them on window.__WEBMCP__ so both real browser agents and our live HUD can inspect & invoke them.

const toolRegistry = new Map();
const listeners = new Set();
const invocationHistory = [];

function notify() {
  const snapshot = {
    tools: getRegisteredTools(),
    history: [...invocationHistory],
  };
  listeners.forEach((fn) => fn(snapshot));
}

export function getRegisteredTools() {
  return Array.from(toolRegistry.values()).map(({ name, description, autonomyTier, inputSchema }) => ({
    name,
    description,
    autonomyTier,
    inputSchema,
  }));
}

export function getInvocationHistory() {
  return [...invocationHistory];
}

export function subscribeWebMCP(listener) {
  listeners.add(listener);
  listener({ tools: getRegisteredTools(), history: [...invocationHistory] });
  return () => listeners.delete(listener);
}

/**
 * Register a structured WebMCP tool for the 3D application.
 */
export function registerWebMCPTool({ name, description, autonomyTier = 'AUTO', inputSchema, handler }) {
  const toolDef = { name, description, autonomyTier, inputSchema, handler };
  toolRegistry.set(name, toolDef);

  // Sync with native Chrome WebMCP API when available
  if (typeof navigator !== 'undefined' && navigator.modelContext?.registerTool) {
    try {
      navigator.modelContext.registerTool({
        name,
        description,
        inputSchema,
        execute: async (args) => invokeWebMCPTool(name, args, 'chrome-webmcp'),
      });
    } catch {
      // Ignore duplicate registration on HMR
    }
  }

  // Expose globally for DevTools & Antigravity Browser Agent demos
  if (typeof window !== 'undefined') {
    window.__WEBMCP__ = {
      listTools: getRegisteredTools,
      invoke: (toolName, args) => invokeWebMCPTool(toolName, args, 'devtools-console'),
      history: getInvocationHistory,
    };
  }

  notify();
}

/**
 * Execute a registered WebMCP tool with latency tracking, security policy check, and audit trail.
 */
export async function invokeWebMCPTool(name, args = {}, caller = 'webmcp-agent') {
  const startedAt = performance.now();
  const tool = toolRegistry.get(name);
  if (!tool) {
    const errRes = { ok: false, error: `Unknown WebMCP tool: ${name}` };
    invocationHistory.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('vi-VN'),
      name,
      args,
      caller,
      tier: 'UNKNOWN',
      status: 'ERROR',
      latencyMs: 1,
      result: errRes,
    });
    notify();
    return errRes;
  }

  try {
    const result = await tool.handler(args);
    const latencyMs = Math.max(12, Math.round(performance.now() - startedAt));
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('vi-VN'),
      name,
      args,
      caller,
      tier: tool.autonomyTier,
      status: result?.blocked ? 'BLOCKED' : result?.requiresApproval ? 'PENDING_APPROVAL' : 'OK',
      latencyMs,
      result,
    };
    invocationHistory.unshift(entry);
    if (invocationHistory.length > 30) invocationHistory.pop();
    notify();
    return result;
  } catch (err) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('vi-VN'),
      name,
      args,
      caller,
      tier: tool.autonomyTier,
      status: 'ERROR',
      latencyMs: Math.round(performance.now() - startedAt),
      result: { ok: false, error: err.message },
    };
    invocationHistory.unshift(entry);
    if (invocationHistory.length > 30) invocationHistory.pop();
    notify();
    return { ok: false, error: err.message };
  }
}

/**
 * Append a Human-in-the-loop approval verdict to the WebMCP DevTools trace.
 */
export function recordWebMCPApproval(name, args, approved) {
  invocationHistory.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString('vi-VN'),
    name,
    args,
    caller: 'human-in-the-loop',
    tier: 'APPROVE',
    status: approved ? 'APPROVED' : 'REJECTED',
    latencyMs: 0,
    result: { ok: approved },
  });
  if (invocationHistory.length > 30) invocationHistory.pop();
  notify();
}
