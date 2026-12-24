// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test } from "vitest";
import { getShortcutHint, parseShortcutAlias, useShortcutStore } from "@/stores/shortcutStore";
import { shortcutsHandler } from "./shortcuts";

const clear = () => useShortcutStore.setState({ pluginShortcuts: [], pluginBindings: {} });

beforeEach(() => {
  clear();
  useShortcutStore.getState().registerPluginShortcut({
    id: "p:open", pluginId: "p", label: () => "Open", description: () => "",
    defaultAlias: parseShortcutAlias("ctrl+alt+j"), execute: () => {},
  });
});
afterEach(clear);

test("a plugin binding round-trips", async () => {
  useShortcutStore.getState().setKey("p:open", "u", true, false, true);
  const exported = await shortcutsHandler.export();
  useShortcutStore.setState({ pluginBindings: {} });
  await shortcutsHandler.import(exported);
  expect(getShortcutHint("p:open")).toBe("Ctrl+Alt+U");
});

test("a tab position's second binding round-trips", async () => {
  useShortcutStore.getState().resetAll();
  useShortcutStore.getState().setKey("tab-2", "k", true, false, true, 2);
  const exported = await shortcutsHandler.export();
  useShortcutStore.getState().setKey("tab-2", "j", true, false, false, 2);
  await shortcutsHandler.import(exported);
  expect(useShortcutStore.getState().shortcuts.find((s) => s.id === "tab-2")!.secondary)
    .toMatchObject({ key: "k", ctrl: true, shift: false, alt: true });
});
