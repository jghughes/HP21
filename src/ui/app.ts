// Bootstraps the calculator: wires the engine to the keypad, keyboard input, and display views.

import { Calculator } from "../engine/calculator.js";
import { renderKeypad, updateActiveAngleMode, updateActiveDisplayMode } from "./keypad.js";
import { renderDisplay } from "./display-view.js";
import { mapKeyboardEvent } from "./keyboard-input.js";
import { renderSimpleKeypad, SIMPLE_COMMAND_KINDS } from "./simple-keypad.js";
import type { Command } from "../engine/commands.js";

function requireElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Required element #${id} not found`);
  }
  return el as T;
}

function main(): void {
  const calculator = new Calculator();

  const displayEl = requireElement<HTMLElement>("display");
  const xLineEl = requireElement<HTMLElement>("display-x");
  const yLineEl = requireElement<HTMLElement>("display-y");
  const keypadEl = requireElement<HTMLElement>("keypad");
  const calculatorEl = requireElement<HTMLElement>("calculator");
  const rpnViewEl = requireElement<HTMLElement>("rpn-view");
  const simpleViewEl = requireElement<HTMLElement>("simple-view");
  const simpleXEl = requireElement<HTMLElement>("simple-display-x");
  const simpleYEl = requireElement<HTMLElement>("simple-display-y");
  const simpleKeypadEl = requireElement<HTMLElement>("simple-keypad");
  const toggleEl = requireElement<HTMLButtonElement>("view-toggle");
  let view: "rpn" | "simple" = "rpn";

  function update(): void {
    renderDisplay({ displayEl, xLineEl, yLineEl }, calculator.getDisplayState());
    const settings = calculator.getSettings();
    updateActiveAngleMode(keypadEl, settings.angleMode);
    updateActiveDisplayMode(keypadEl, settings.displayMode, calculator.getPendingDisplayMode());
    simpleXEl.textContent = calculator.getPlainXText();
    simpleYEl.textContent = calculator.getPlainYText();
  }

  function handleCommand(command: Command): void {
    calculator.execute(command);
    update();
  }

  function setView(next: "rpn" | "simple"): void {
    view = next;
    rpnViewEl.hidden = next !== "rpn";
    simpleViewEl.hidden = next !== "simple";
    calculatorEl.classList.toggle("calculator-simple", next === "simple");
    toggleEl.textContent = next === "rpn" ? "Simple" : "HP-21";
    toggleEl.setAttribute("aria-label", next === "rpn" ? "Switch to simple view" : "Switch to HP-21 view");
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      // View preference just won't persist.
    }
  }

  renderKeypad(keypadEl, handleCommand);
  renderSimpleKeypad(simpleKeypadEl, handleCommand);
  toggleEl.addEventListener("click", () => setView(view === "rpn" ? "simple" : "rpn"));

  window.addEventListener("keydown", (event) => {
    const command = mapKeyboardEvent(event);
    if (command && (view === "rpn" || SIMPLE_COMMAND_KINDS.has(command.kind))) {
      event.preventDefault();
      handleCommand(command);
    }
  });

  let storedView: string | null = null;
  try {
    storedView = localStorage.getItem(VIEW_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
  setView(storedView === "simple" ? "simple" : "rpn");
  update();
}

const VIEW_STORAGE_KEY = "hp21.view";

main();
