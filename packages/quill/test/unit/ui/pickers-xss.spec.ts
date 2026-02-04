import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import ColorPicker from '../../src/ui/color-picker.js';
import IconPicker from '../../src/ui/icon-picker.js';

describe('XSS Prevention in Pickers', () => {
  describe('ColorPicker XSS Prevention', () => {
    let select: HTMLSelectElement;

    beforeEach(() => {
      select = document.createElement('select');
      select.classList.add('ql-color');
      const option = document.createElement('option');
      option.value = '#000000';
      select.appendChild(option);
      document.body.appendChild(select);
    });

    afterEach(() => {
      select.remove();
    });

    it('should escape HTML in label parameter', () => {
      const maliciousLabel = '<script>alert("XSS")</script>';
      const picker = new ColorPicker(select, maliciousLabel);
      
      // The label should contain escaped HTML, not the script tag
      expect(picker.label.innerHTML).toBe(
        '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;',
      );
      expect(picker.label.innerHTML).not.toContain('<script>');
    });

    it('should escape onclick in label', () => {
      const maliciousLabel = '<img onerror="alert(\'XSS\')" src="x">';
      const picker = new ColorPicker(select, maliciousLabel);
      
      expect(picker.label.innerHTML).toContain('&lt;img');
      expect(picker.label.innerHTML).not.toContain('onerror=');
    });

    it('should handle normal HTML-like strings safely', () => {
      const label = 'Color & Style';
      const picker = new ColorPicker(select, label);
      
      expect(picker.label.innerHTML).toBe('Color &amp; Style');
    });
  });

  describe('IconPicker XSS Prevention', () => {
    let select: HTMLSelectElement;

    beforeEach(() => {
      select = document.createElement('select');
      select.classList.add('ql-align');
      
      const option1 = document.createElement('option');
      option1.value = 'left';
      option1.textContent = 'Left';
      select.appendChild(option1);
      
      const option2 = document.createElement('option');
      option2.value = 'right';
      option2.textContent = 'Right';
      select.appendChild(option2);
      
      document.body.appendChild(select);
    });

    afterEach(() => {
      select.remove();
    });

    it('should escape HTML in icon data', () => {
      const maliciousIcons = {
        left: '<script>alert("XSS")</script>',
        right: 'valid-icon',
      };
      
      const picker = new IconPicker(select, maliciousIcons);
      
      const items = picker.container.querySelectorAll('.ql-picker-item');
      expect(items[0].innerHTML).toBe(
        '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;',
      );
      expect(items[0].innerHTML).not.toContain('<script>');
    });

    it('should escape onclick in icons', () => {
      const maliciousIcons = {
        left: '<img onerror="alert(\'XSS\')" src="x">',
        right: 'valid-icon',
      };
      
      const picker = new IconPicker(select, maliciousIcons);
      
      const items = picker.container.querySelectorAll('.ql-picker-item');
      expect(items[0].innerHTML).toContain('&lt;img');
      expect(items[0].innerHTML).not.toContain('onerror=');
    });

    it('should escape label when selecting item', () => {
      const maliciousIcons = {
        left: '<svg><script>alert("XSS")</script></svg>',
        right: 'valid-icon',
      };
      
      const picker = new IconPicker(select, maliciousIcons);
      const firstItem = picker.container.querySelector('.ql-picker-item');
      
      if (firstItem) {
        picker.selectItem(firstItem as HTMLElement);
        
        // Label should have escaped content
        expect(picker.label.innerHTML).toContain('&lt;svg&gt;');
        expect(picker.label.innerHTML).not.toContain('<svg><script>');
      }
    });

    it('should handle ampersands in icons', () => {
      const icons = {
        left: 'Left & Right Arrow',
        right: 'Right & Left',
      };
      
      const picker = new IconPicker(select, icons);
      
      const items = picker.container.querySelectorAll('.ql-picker-item');
      expect(items[0].innerHTML).toBe('Left &amp; Right Arrow');
      expect(items[1].innerHTML).toBe('Right &amp; Left');
    });
  });
});
