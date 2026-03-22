import { Loader2 } from "lucide-react";

interface ToolInvocation {
  toolName: string;
  state: string;
  args?: Record<string, unknown>;
  result?: unknown;
  toolCallId: string;
}

interface ToolInvocationDisplayProps {
  toolInvocation: ToolInvocation;
}

function getFilename(path: unknown): string | null {
  if (typeof path !== "string") return null;
  const segments = path.split("/");
  return segments[segments.length - 1] || null;
}

export function getToolDisplayLabel(
  toolName: string,
  args: Record<string, unknown> | undefined,
  isComplete: boolean
): string {
  const filename = getFilename(args?.path);

  if (toolName === "str_replace_editor") {
    const command = args?.command;
    switch (command) {
      case "create":
        return isComplete
          ? `Created ${filename ?? "file"}`
          : `Creating ${filename ?? "file"}`;
      case "str_replace":
        return isComplete
          ? `Edited ${filename ?? "file"}`
          : `Editing ${filename ?? "file"}`;
      case "insert":
        return isComplete
          ? `Edited ${filename ?? "file"}`
          : `Editing ${filename ?? "file"}`;
      case "view":
        return isComplete
          ? `Read ${filename ?? "file"}`
          : `Reading ${filename ?? "file"}`;
      case "undo_edit":
        return isComplete
          ? `Reverted ${filename ?? "file"}`
          : `Reverting ${filename ?? "file"}`;
    }
  }

  if (toolName === "file_manager") {
    const command = args?.command;
    switch (command) {
      case "rename":
        return isComplete
          ? `Renamed ${filename ?? "file"}`
          : `Renaming ${filename ?? "file"}`;
      case "delete":
        return isComplete
          ? `Deleted ${filename ?? "file"}`
          : `Deleting ${filename ?? "file"}`;
    }
  }

  return toolName;
}

export function ToolInvocationDisplay({
  toolInvocation,
}: ToolInvocationDisplayProps) {
  const isComplete =
    toolInvocation.state === "result" && toolInvocation.result != null;
  const label = getToolDisplayLabel(
    toolInvocation.toolName,
    toolInvocation.args,
    isComplete
  );

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isComplete ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          <span className="text-neutral-700">{label}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
          <span className="text-neutral-700">{label}</span>
        </>
      )}
    </div>
  );
}
