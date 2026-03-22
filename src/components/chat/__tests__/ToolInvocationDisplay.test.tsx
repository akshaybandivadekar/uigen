import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import {
  ToolInvocationDisplay,
  getToolDisplayLabel,
} from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

test("shows 'Created' with filename for completed str_replace_editor create", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "create", path: "/App.jsx" },
      }}
    />
  );

  expect(screen.getByText("Created App.jsx")).toBeDefined();
});

test("shows 'Creating' with filename for pending str_replace_editor create", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "2",
        toolName: "str_replace_editor",
        state: "pending",
        args: { command: "create", path: "/components/Button.tsx" },
      }}
    />
  );

  expect(screen.getByText("Creating Button.tsx")).toBeDefined();
});

test("shows 'Edited' for completed str_replace command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "3",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: {
          command: "str_replace",
          path: "/src/Counter.jsx",
          old_str: "foo",
          new_str: "bar",
        },
      }}
    />
  );

  expect(screen.getByText("Edited Counter.jsx")).toBeDefined();
});

test("shows 'Editing' for pending insert command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "4",
        toolName: "str_replace_editor",
        state: "pending",
        args: { command: "insert", path: "/index.js", insert_line: 5 },
      }}
    />
  );

  expect(screen.getByText("Editing index.js")).toBeDefined();
});

test("shows 'Read' for completed view command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "5",
        toolName: "str_replace_editor",
        state: "result",
        result: "file contents",
        args: { command: "view", path: "/utils/helpers.ts" },
      }}
    />
  );

  expect(screen.getByText("Read helpers.ts")).toBeDefined();
});

test("shows 'Reverted' for completed undo_edit command", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "6",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "undo_edit", path: "/App.jsx" },
      }}
    />
  );

  expect(screen.getByText("Reverted App.jsx")).toBeDefined();
});

test("shows 'Renamed' for completed file_manager rename", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "7",
        toolName: "file_manager",
        state: "result",
        result: { success: true },
        args: {
          command: "rename",
          path: "/old-name.jsx",
          new_path: "/new-name.jsx",
        },
      }}
    />
  );

  expect(screen.getByText("Renamed old-name.jsx")).toBeDefined();
});

test("shows 'Deleted' for completed file_manager delete", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "8",
        toolName: "file_manager",
        state: "result",
        result: { success: true },
        args: { command: "delete", path: "/temp.js" },
      }}
    />
  );

  expect(screen.getByText("Deleted temp.js")).toBeDefined();
});

test("shows 'Deleting' for pending file_manager delete", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "9",
        toolName: "file_manager",
        state: "pending",
        args: { command: "delete", path: "/temp.js" },
      }}
    />
  );

  expect(screen.getByText("Deleting temp.js")).toBeDefined();
});

test("falls back to toolName for unknown tools", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "10",
        toolName: "unknown_tool",
        state: "result",
        result: "ok",
        args: {},
      }}
    />
  );

  expect(screen.getByText("unknown_tool")).toBeDefined();
});

test("extracts filename from nested path", () => {
  render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "11",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: {
          command: "create",
          path: "/src/components/ui/Dialog.tsx",
        },
      }}
    />
  );

  expect(screen.getByText("Created Dialog.tsx")).toBeDefined();
});

test("shows green dot for completed state", () => {
  const { container } = render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "12",
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "create", path: "/App.jsx" },
      }}
    />
  );

  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("shows spinner for pending state", () => {
  const { container } = render(
    <ToolInvocationDisplay
      toolInvocation={{
        toolCallId: "13",
        toolName: "str_replace_editor",
        state: "pending",
        args: { command: "create", path: "/App.jsx" },
      }}
    />
  );

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("getToolDisplayLabel handles missing args gracefully", () => {
  expect(getToolDisplayLabel("str_replace_editor", undefined, true)).toBe(
    "str_replace_editor"
  );
});

test("getToolDisplayLabel handles missing path", () => {
  expect(
    getToolDisplayLabel("str_replace_editor", { command: "create" }, true)
  ).toBe("Created file");
});
