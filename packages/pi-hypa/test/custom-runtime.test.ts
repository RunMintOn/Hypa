import test from "node:test";
import assert from "node:assert/strict";
import registerHypaExtension from "../extensions/index.js";

test("custom extension does not subscribe to events that can alter native tools", () => {
  const subscribedEvents: string[] = [];
  const registeredTools: string[] = [];
  const registeredCommands: string[] = [];
  const previousConfig = process.env.HYPA_PI_CONFIG;
  process.env.HYPA_PI_CONFIG = "none";

  try {
    registerHypaExtension({
      exec: async () => ({ stdout: "", stderr: "", code: 0 }),
      registerTool(definition: { name: string }) { registeredTools.push(definition.name); },
      registerCommand(name: string) { registeredCommands.push(name); },
      getActiveTools: () => ["bash", "read", "grep", "find", "ls"],
      on: (event: string) => subscribedEvents.push(event),
    } as never);
  } finally {
    if (previousConfig === undefined) delete process.env.HYPA_PI_CONFIG;
    else process.env.HYPA_PI_CONFIG = previousConfig;
  }

  assert.deepEqual(subscribedEvents, []);
  assert.deepEqual(registeredTools, ["hypa_read", "hypa_grep"]);
  assert.deepEqual(registeredCommands, ["hypa"]);
});
