import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { sanitizeExternalHtml } from '../../src/core/utils/sanitizeHtml.js';

describe('External HTML Sanitization', () => {
  describe('sanitizeExternalHtml', () => {
    it('should remove script tags', () => {
      const input = '<p>Hello</p><script>alert("XSS")</script>';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('<script>');
      expect(result).toContain('Hello');
    });

    it('should remove iframe tags', () => {
      const input = '<p>Content</p><iframe src="http://evil.com"></iframe>';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('<iframe>');
      expect(result).toContain('Content');
    });

    it('should remove event handler attributes', () => {
      const input = '<div onclick="alert(\'XSS\')">Click me</div>';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('onclick');
    });

    it('should remove onerror attributes', () => {
      const input = '<img src="x" onerror="alert(\'XSS\')">';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('onerror');
    });

    it('should remove javascript: URLs from href', () => {
      const input = '<a href="javascript:alert(\'XSS\')">Click</a>';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('javascript:');
    });

    it('should remove javascript: URLs from src', () => {
      const input = '<img src="javascript:alert(\'XSS\')">';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('javascript:');
    });

    it('should remove data: URLs', () => {
      const input = '<img src="data:text/html,<script>alert(\'XSS\')</script>">';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('data:');
    });

    it('should preserve safe HTML structure', () => {
      const input =
        '<ul><li>Item 1</li><li>Item 2</li></ul><p>Safe text</p>';
      const result = sanitizeExternalHtml(input);
      expect(result).toContain('Item 1');
      expect(result).toContain('Item 2');
      expect(result).toContain('Safe text');
    });

    it('should preserve safe formatting tags', () => {
      const input =
        '<p><strong>Bold</strong> <em>Italic</em> <u>Underline</u></p>';
      const result = sanitizeExternalHtml(input);
      expect(result).toContain('Bold');
      expect(result).toContain('Italic');
      expect(result).toContain('Underline');
    });

    it('should remove form elements', () => {
      const input = '<form><input type="text"><textarea></textarea></form>';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('<form>');
    });

    it('should remove object and embed tags', () => {
      const input =
        '<object><embed src="evil.swf"></object>';
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('<object>');
      expect(result).not.toContain('<embed>');
    });

    it('should handle complex MSWord HTML', () => {
      const input = `
        <p class="MsoNormal" style="mso-list:Ignore">
          <span>Item 1</span>
          <script>alert('xss')</script>
        </p>
        <a onclick="fetch('http://evil.com')">Link</a>
      `;
      const result = sanitizeExternalHtml(input);
      expect(result).not.toContain('<script>');
      expect(result).not.toContain('onclick');
      expect(result).toContain('Item 1');
    });

    it('should handle empty input', () => {
      expect(sanitizeExternalHtml('')).toBe('');
    });

    it('should handle non-string input gracefully', () => {
      // @ts-expect-error Testing invalid input
      expect(sanitizeExternalHtml(null)).toBe('');
      // @ts-expect-error Testing invalid input
      expect(sanitizeExternalHtml(undefined)).toBe('');
      // @ts-expect-error Testing invalid input
      expect(sanitizeExternalHtml(123)).toBe('');
    });
  });
});
