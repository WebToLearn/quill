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

/**
 * Sanitizes HTML from external sources (e.g., pasted content from Word).
 * Creates a temporary container to parse and filter the HTML safely,
 * removing potentially dangerous scripts while preserving safe formatting.
 * 
 * @param html - The HTML string from external source to sanitize
 * @returns The sanitized HTML string
 */
export function sanitizeExternalHtml(html: string): string {
  if (typeof html !== 'string') {
    return '';
  }

  // Create a temporary container to parse the HTML
  const temp = document.createElement('div');
  temp.innerHTML = html;

  // Remove dangerous elements
  const dangerousElements = temp.querySelectorAll(
    'script, iframe, object, embed, form, input[type="hidden"], style[data-*]',
  );
  dangerousElements.forEach((el) => el.remove());

  // Remove event handler attributes
  const allElements = temp.querySelectorAll('*');
  allElements.forEach((el) => {
    // Remove all on* attributes (onclick, onerror, etc.)
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on')) {
        el.removeAttribute(attr.name);
      }
      // Remove javascript: URLs
      if (
        (attr.name === 'href' || attr.name === 'src' || attr.name === 'action') &&
        attr.value.match(/^(javascript|data|vbscript|file):/i)
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return temp.innerHTML;
}
