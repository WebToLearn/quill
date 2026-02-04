import { describe, it, expect } from 'vitest';
import { escapeHtml } from '../../../src/core/utils/sanitizeHtml.js';

describe('HTML Sanitization', () => {
  describe('escapeHtml', () => {
    it('should escape ampersands', () => {
      expect(escapeHtml('A & B')).toBe('A &amp; B');
    });

    it('should escape less-than signs', () => {
      expect(escapeHtml('A < B')).toBe('A &lt; B');
    });

    it('should escape greater-than signs', () => {
      expect(escapeHtml('A > B')).toBe('A &gt; B');
    });

    it('should escape double quotes', () => {
      expect(escapeHtml('He said "Hello"')).toBe('He said &quot;Hello&quot;');
    });

    it('should escape single quotes', () => {
      expect(escapeHtml("It's fine")).toBe('It&#039;s fine');
    });

    it('should escape script tags', () => {
      expect(escapeHtml('<script>alert("XSS")</script>')).toBe(
        '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;',
      );
    });

    it('should escape img tags with onerror', () => {
      expect(
        escapeHtml('<img src="x" onerror="alert(\'XSS\')">'),
      ).toBe(
        '&lt;img src=&quot;x&quot; onerror=&quot;alert(&#039;XSS&#039;)&quot;&gt;',
      );
    });

    it('should escape onclick attributes', () => {
      expect(escapeHtml('<div onclick="alert(\'XSS\')">Click me</div>')).toBe(
        '&lt;div onclick=&quot;alert(&#039;XSS&#039;)&quot;&gt;Click me&lt;/div&gt;',
      );
    });

    it('should escape multiple dangerous characters', () => {
      expect(
        escapeHtml('<script>alert("XSS") & test</script>'),
      ).toBe(
        '&lt;script&gt;alert(&quot;XSS&quot;) &amp; test&lt;/script&gt;',
      );
    });

    it('should handle empty string', () => {
      expect(escapeHtml('')).toBe('');
    });

    it('should handle normal text without special characters', () => {
      expect(escapeHtml('Hello World')).toBe('Hello World');
    });

    it('should escape data URLs', () => {
      expect(
        escapeHtml('data:text/html,<script>alert("XSS")</script>'),
      ).toBe(
        'data:text/html,&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;',
      );
    });

    it('should escape javascript: protocol', () => {
      expect(escapeHtml('javascript:alert("XSS")')).toBe(
        'javascript:alert(&quot;XSS&quot;)',
      );
    });

    it('should handle mixed content with multiple escapes needed', () => {
      expect(
        escapeHtml(
          'Click <here> & don\'t try <script>alert("bad")</script>',
        ),
      ).toBe(
        'Click &lt;here&gt; &amp; don&#039;t try &lt;script&gt;alert(&quot;bad&quot;)&lt;/script&gt;',
      );
    });

    it('should handle non-string input gracefully', () => {
      // @ts-expect-error Testing invalid input
      expect(escapeHtml(null)).toBe('');
      // @ts-expect-error Testing invalid input
      expect(escapeHtml(undefined)).toBe('');
      // @ts-expect-error Testing invalid input
      expect(escapeHtml(123)).toBe('');
    });
  });
});
