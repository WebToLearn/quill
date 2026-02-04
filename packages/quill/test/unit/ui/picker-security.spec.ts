import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Picker from '../../src/ui/picker.js';

describe('Picker XSS Prevention', () => {
  let select: HTMLSelectElement;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    
    select = document.createElement('select');
    select.id = 'test-picker';
    
    const option1 = document.createElement('option');
    option1.value = 'left';
    option1.textContent = 'Left';
    select.appendChild(option1);
    
    const option2 = document.createElement('option');
    option2.value = 'right';
    option2.textContent = 'Right';
    select.appendChild(option2);
    
    container.appendChild(select);
  });

  afterEach(() => {
    container.remove();
  });

  describe('Attribute whitelisting', () => {
    it('should only allow safe attributes on select', () => {
      // Create a select with unsafe attributes
      const unsafeSelect = document.createElement('select');
      unsafeSelect.setAttribute('id', 'safe-id');
      unsafeSelect.setAttribute('class', 'safe-class');
      unsafeSelect.setAttribute('onclick', 'alert("XSS")');
      unsafeSelect.setAttribute('data-evil', 'malicious');
      
      const option = document.createElement('option');
      option.value = 'test';
      unsafeSelect.appendChild(option);
      
      container.appendChild(unsafeSelect);
      
      const picker = new Picker(unsafeSelect);
      
      // Check that only safe attributes were copied
      expect(picker.container.getAttribute('id')).toBe('safe-id');
      expect(picker.container.getAttribute('class')).toBe('safe-class');
      expect(picker.container.getAttribute('onclick')).toBeNull();
      expect(picker.container.getAttribute('data-evil')).toBeNull();
    });

    it('should preserve data-id attribute', () => {
      const testSelect = document.createElement('select');
      testSelect.setAttribute('data-id', 'my-picker');
      
      const option = document.createElement('option');
      option.value = 'test';
      testSelect.appendChild(option);
      
      container.appendChild(testSelect);
      
      const picker = new Picker(testSelect);
      
      expect(picker.container.getAttribute('data-id')).toBe('my-picker');
    });

    it('should block event handler attributes', () => {
      const testSelect = document.createElement('select');
      testSelect.setAttribute('onload', 'alert("XSS")');
      testSelect.setAttribute('onmouseover', 'alert("XSS")');
      
      const option = document.createElement('option');
      option.value = 'test';
      testSelect.appendChild(option);
      
      container.appendChild(testSelect);
      
      const picker = new Picker(testSelect);
      
      expect(picker.container.getAttribute('onload')).toBeNull();
      expect(picker.container.getAttribute('onmouseover')).toBeNull();
    });
  });

  describe('DropdownIcon security', () => {
    it('should render dropdown icon without XSS', () => {
      const picker = new Picker(select);
      const label = picker.label;
      
      // Label should have content (the dropdown icon SVG)
      expect(label.innerHTML.length).toBeGreaterThan(0);
      
      // Should not contain script tags
      expect(label.innerHTML).not.toContain('<script>');
    });
  });
});
