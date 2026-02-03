/**
 * Escapes HTML special characters to prevent XSS vulnerabilities.
 * Used when setting innerHTML with potentially untrusted data.
 * 
 * @param html - The HTML string to escape
 * @returns The escaped HTML string safe for innerHTML
 */
export function escapeHtml(html: string): string {
  if (typeof html !== 'string') {
    return '';
  }

  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };

  return html.replace(/[&<>"']/g, (char) => map[char]);
}

/**
 * Safely sets inner HTML on an element while escaping potentially dangerous content.
 * Use this when setting innerHTML with user-provided or untrusted data.
 * 
 * @param element - The HTML element to modify
 * @param html - The HTML string to set (will be escaped)
 */
export function setInnerHtmlSafely(element: HTMLElement, html: string): void {
  element.innerHTML = escapeHtml(html);
}

/**
 * Safely appends text content as HTML while escaping special characters.
 * 
 * @param element - The HTML element to modify
 * @param html - The HTML string to append (will be escaped)
 */
export function appendHtmlSafely(element: HTMLElement, html: string): void {
  element.innerHTML += escapeHtml(html);
}
