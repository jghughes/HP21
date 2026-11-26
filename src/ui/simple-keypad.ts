// Renders the large-button simplified keypad. Keys emit the same RPN Commands as the HP-21
// keypad, so both views share one engine and identical semantics (ENTER, then operator).

import type { Command } from "../engine/commands.js";

interface SimpleKeyDef {
  readonly id: string;
  readonly label: string;
  readonly kind: "digit" | "operator" | "function" | "enter";
  readonly wide?: boolean;
  readonly command: Command;
}

export const SIMPLE_KEY_LAYOUT: readonly SimpleKeyDef[] = [
  { id: "chs", label: "CHS", kind: "function", command: { kind: "chs" } },
  { id: "clx", label: "CLX", kind: "function", command: { kind: "clx" } },
  { id: "clearall", label: "CLEAR", kind: "function", command: { kind: "clearAll" } },
  { id: "div", label: "\u00f7", kind: "operator", command: { kind: "div" } },

  { id: "7", label: "7", kind: "digit", command: { kind: "digit", value: "7" } },
  { id: "8", label: "8", kind: "digit", command: { kind: "digit", value: "8" } },
  { id: "9", label: "9", kind: "digit", command: { kind: "digit", value: "9" } },
  { id: "mul", label: "\u00d7", kind: "operator", command: { kind: "mul" } },

  { id: "4", label: "4", kind: "digit", command: { kind: "digit", value: "4" } },
  { id: "5", label: "5", kind: "digit", command: { kind: "digit", value: "5" } },
  { id: "6", label: "6", kind: "digit", command: { kind: "digit", value: "6" } },
  { id: "sub", label: "\u2212", kind: "operator", command: { kind: "sub" } },

  { id: "1", label: "1", kind: "digit", command: { kind: "digit", value: "1" } },
  { id: "2", label: "2", kind: "digit", command: { kind: "digit", value: "2" } },
  { id: "3", label: "3", kind: "digit", command: { kind: "digit", value: "3" } },
  { id: "add", label: "+", kind: "operator", command: { kind: "add" } },

  { id: "0", label: "0", kind: "digit", command: { kind: "digit", value: "0" } },
  { id: "decimal", label: ".", kind: "digit", command: { kind: "decimalPoint" } },
  { id: "enter", label: "ENTER", kind: "enter", wide: true, command: { kind: "enter" } },
];

/** Command kinds reachable from the simple keypad; the keyboard is restricted to these in that view. */
export const SIMPLE_COMMAND_KINDS: ReadonlySet<string> = new Set(
  SIMPLE_KEY_LAYOUT.map((key) => key.command.kind)
);

export function renderSimpleKeypad(
  container: HTMLElement,
  onCommand: (command: Command) => void
): void {
  container.innerHTML = "";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", "Simplified keypad");

  for (const key of SIMPLE_KEY_LAYOUT) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `simple-key simple-key-${key.kind}`;
    if (key.wide) {
      button.classList.add("simple-key-wide");
    }
    button.dataset["simpleKeyId"] = key.id;
    button.setAttribute("aria-label", key.label);
    button.textContent = key.label;
    button.addEventListener("click", () => onCommand(key.command));
    container.appendChild(button);
  }
}
