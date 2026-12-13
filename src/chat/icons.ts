export type IconName = 'send' | 'fontSize' | 'hide' | 'chat';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

const iconPaths: Record<IconName, readonly string[]> = {
  send: ['M3 11 L21 3 L13 21 L11 13 Z', 'M11 13 L21 3'],
  fontSize: ['M3 19 L6.5 10 L10 19', 'M4.2 16 H8.8', 'M11 19 L16 5 L21 19', 'M12.8 14 H19.2'],
  hide: ['M6 6 L18 18', 'M18 6 L6 18'],
  chat: ['M4 5 H20 V16 H10 L5 20 V16 H4 Z']
};

export function createIcon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  for (const d of iconPaths[name]) {
    const path = document.createElementNS(SVG_NAMESPACE, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }

  return svg;
}

export function createIconButton(icon: IconName, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chat-icon-button';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.appendChild(createIcon(icon));
  return button;
}
