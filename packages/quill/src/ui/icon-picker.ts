import Picker from './picker.js';
import { escapeHtml } from '../core/utils/sanitizeHtml.js';

class IconPicker extends Picker {
  defaultItem: HTMLElement | null;

  constructor(select: HTMLSelectElement, icons: Record<string, string>) {
    super(select);
    this.container.classList.add('ql-icon-picker');
    Array.from(this.container.querySelectorAll('.ql-picker-item')).forEach(
      (item) => {
        const iconHtml = icons[item.getAttribute('data-value') || ''] || '';
        item.innerHTML = escapeHtml(iconHtml);
      },
    );
    this.defaultItem = this.container.querySelector('.ql-selected');
    this.selectItem(this.defaultItem);
  }

  selectItem(target: HTMLElement | null, trigger?: boolean) {
    super.selectItem(target, trigger);
    const item = target || this.defaultItem;
    if (item != null) {
      const itemHtml = item.innerHTML;
      if (this.label.innerHTML === itemHtml) return;
      this.label.innerHTML = escapeHtml(itemHtml);
    }
  }
}

export default IconPicker;
