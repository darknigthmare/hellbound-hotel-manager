import type { KeyboardEvent } from 'react';

export function SelectionSteps({ step }: { step: 'fighters' | 'arena' }) {
  return <ol className="iv-flow-steps" aria-label="Préparation du duel">
    <li aria-current={step === 'fighters' ? 'step' : undefined}>Combattants</li>
    <li aria-current={step === 'arena' ? 'step' : undefined}>Arène</li>
    <li>Combat</li>
  </ol>;
}

/** Move focus within the rendered CSS grid. Enter/Space keep native button activation. */
export function navigateSelectionGrid(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
  if (!keys.includes(event.key) || !(event.target instanceof HTMLButtonElement)) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > button'));
  const current = buttons.indexOf(event.target);
  if (current < 0) return;
  const columns = Math.max(1, getComputedStyle(event.currentTarget).gridTemplateColumns.trim().split(/\s+/).length);
  const last = buttons.length - 1;
  let next = current;
  switch (event.key) {
    case 'ArrowLeft': next = Math.max(0, current - 1); break;
    case 'ArrowRight': next = Math.min(last, current + 1); break;
    case 'ArrowUp': if (current >= columns) next -= columns; break;
    case 'ArrowDown': if (Math.floor(current / columns) < Math.floor(last / columns)) next = Math.min(last, current + columns); break;
    case 'Home': next = 0; break;
    case 'End': next = last; break;
  }
  event.preventDefault();
  buttons[next].focus();
}
