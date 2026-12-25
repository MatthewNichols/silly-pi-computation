/** Creates a button. Without a click handler it submits the surrounding form. */
export function createButton(text: string, onClick?: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = text;
  button.type = onClick ? 'button' : 'submit';
  if (onClick) button.addEventListener('click', onClick);
  return button;
}
