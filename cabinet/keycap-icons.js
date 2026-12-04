/* Original key legends for the two offline Medovik studies. */
(() => {
  'use strict';

  const line = d => `<path d="${d}"/>`;
  const ink = d => `<path d="${d}" stroke="none" fill="currentColor"/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="none" fill="currentColor"/>`;

  // Clipped corners, flat cuts and broad counters stay legible in a recessed key.
  const engraved = {
    subscription:
      line('M6 6.5H26L28 8.5V13L25.5 15.5L28 18V23.5L26 25.5H6L4 23.5V18L6.5 15.5L4 13V8.5Z') +
      line('M20.5 7V11M20.5 14V18M20.5 21V25') +
      '<image href="brand.png" x="6.1" y="9.35" width="13.5" height="13.5"/>',
    referral:
      line('M14 11L17 8L20 5H24L27 8V12L21 18H18') +
      line('M18 21L15 24L12 27H8L5 24V20L11 14H14') +
      line('M11.5 20.5L20.5 11.5'),
    support:
      line('M5.2 17.5V11.4L10.1 6.5H21.9L26.8 11.4V19.8') +
      line('M5.2 14.1H9.8V22.3H6.5L4.1 19.9V16.3ZM26.8 14.1H22.2V22.3H25.5L27.9 19.9V16.3Z') +
      line('M24.5 23L21.8 26H17.4') + ink('M13.7 24.5H18.2V27.5H13.7Z'),
    documents:
      line('M4.6 9.5H11.4L14.2 12.3H26.3L28 14V24.4L26.4 26H5.4L3.8 24.4V10.3Z') +
      line('M8 8V5.8H23.1L25.5 8.2V10M8 17.5H16'),
    privacy:
      line('M7.5 14H24.5L26 15.5V25L24 27H8L6 25V15.5ZM10.5 13.5V9.5L13.7 6.3H18.3L21.5 9.5V13.5') +
      ink('M15 17.5H17L18 18.5V20L16.9 21.1V23H15.1V21.1L14 20V18.5Z'),
    terms:
      line('M8 4.8H20.3L25 9.5V26.5H8ZM19.5 5.3V10.3H24.5M11.5 15H20.5M11.5 19H17') +
      line('M5 8.5V28.5H21.5'),
    devices:
      line('M4 20.5V7H21.5V11M3 23.5H14') +
      line('M18.5 13H26.4L28 14.6V25.5L26.4 27H18.5L17 25.5V14.6ZM20.5 23.5H24.5'),
    plans:
      line('M5 7.5H17M22 7.5H27M5 16H8.5M14.5 16H27M5 24.5H19M24.5 24.5H27') +
      ink('M16.5 4.5H22.5V10.5H16.5ZM8.5 13H14.5V19H8.5ZM18.8 21.5H24.8V27.5H18.8Z'),
    order:
      line('M8 5H24V27L21.4 25.1L18.6 27L16 25.1L13.3 27L10.6 25.1L8 27ZM11.5 10H20.5M11.5 14H17M11.5 20H15M18.2 20H20.5'),
    guide:
      line('M3.5 7.5H10.7L16 10.1L21.3 7.5H28.5V24H21.5L16 26.4L10.5 24H3.5ZM16 10.1V25.8M7.2 12H10.2M21.8 12H24.8'),
    questions:
      line('M5 6H27V20.5H16L10 26V20.5H5Z') +
      line('M12.8 11L14.3 9.8H17.2L18.6 11.2V12.6L16 14.3V15.1') + dot(16, 17.8, .95),
    bonus:
      line('M4.5 13H27.5V17.7H4.5ZM6.6 18V26H25.4V18M16 13V25.7') +
      line('M16 12.8L10 11.5L8.7 9.8L9.1 7.6L11.2 6.8L13.1 7.7ZM16 12.8L22 11.5L23.3 9.8L22.9 7.6L20.8 6.8L18.9 7.7Z'),
    copy:
      line('M6 21.5V5.5H18L20 7.5M11 11H23.5L26 13.5V26H11Z'),
    back: line('M14 7.5L5.5 16L14 24.5M6.5 16H26'),
    enter: line('M26 7V18H6M13.3 10.7L6 18L13.3 25.3'),
    check: line('M5.5 16.2L12.5 23.2L26.5 9.2'),
    refresh:
      line('M6 14L8.4 9.4L13 6.9H20L25.8 12.4M25.8 6.8V12.5H20.2M26 18L23.6 22.6L19 25.1H12L6.2 19.6M6.2 25.2V19.5H11.8'),
    chevron: line('M12 7.8L20.2 16L12 24.2'),
    device:
      line('M9 4.5H23L24.5 6V26L23 27.5H9L7.5 26V6ZM13 8H19M13 24H19'),
    profile:
      line('M5.5 7L7 5.5H25L26.5 7V25L25 26.5H7L5.5 25Z') +
      line('M9 21H12L14 17H17L19 11H23'),
    close: line('M7.5 7.5L24.5 24.5M24.5 7.5L7.5 24.5'),
    send: line('M4.5 13.3L27.5 4.8L19.4 27.4L15 17.1ZM15 17.1L22.2 10.1'),
    unlink: line('M12.8 7L10.7 6.6L5 12.3V16.2L8.1 19.3H11.2M19.2 25L21.3 25.4L27 19.7V15.8L23.9 12.7H20.8M7 25L25 7')
  };

  // Each enamel drawing follows a continuous rounded silhouette, like bent wire.
  const enamel = {
    subscription:
      '<rect x="4.8" y="7" width="22.4" height="20.2" rx="4"/>' +
      line('M10.4 4.6V9.2M21.6 4.6V9.2M5.2 13.4H26.8M12 19.8L15 22.8L20.4 17.3'),
    referral:
      line('M13.4 11.1L12.8 10.5C10.8 8.5 7.7 8.5 5.7 10.5C3.7 12.5 3.7 15.6 5.7 17.6L10.2 22.1C12.2 24.1 15.3 24.1 17.3 22.1C19.2 20.2 19.3 17.2 17.6 15.2') +
      line('M18.6 20.9L19.2 21.5C21.2 23.5 24.3 23.5 26.3 21.5C28.3 19.5 28.3 16.4 26.3 14.4L21.8 9.9C19.8 7.9 16.7 7.9 14.7 9.9C12.8 11.8 12.7 14.8 14.4 16.8'),
    support:
      line('M5.4 17.1V15C5.4 9.2 10 5 15.9 5C21.8 5 26.6 9.2 26.6 15V18.8C26.6 23.8 24.3 26.3 20.3 26.3H18') +
      line('M5.7 14.1H7.4C8.7 14.1 9.6 15.1 9.6 16.4V20.6C9.6 21.9 8.7 22.8 7.4 22.8H6.5C4.8 22.8 3.8 21.3 3.8 19.5V17.2C3.8 15.6 4.5 14.4 5.7 14.1ZM26.3 14.1H24.6C23.3 14.1 22.4 15.1 22.4 16.4V20.6C22.4 21.9 23.3 22.8 24.6 22.8H25') +
      line('M14.3 26.3H17.1'),
    documents:
      line('M5 8.7C5 7.1 6.1 6.1 7.7 6.1H12C13.1 6.1 13.6 6.6 14.4 7.4L16.1 9.2H23.2C25.2 9.2 26.2 10.3 26.2 12.1V13.3') +
      line('M5 9.1V23C5 24.7 6.2 25.9 8 25.9H22.2C24.1 25.9 25 25.1 25.6 23.3L28 16.2C28.5 14.8 27.8 13.5 26.1 13.5H11.3C9.8 13.5 9 14.2 8.5 15.8L6.7 21.3'),
    privacy:
      line('M5 16C7.2 11.4 11.3 8.7 16 8.7C20.8 8.7 24.8 11.4 27 16C24.8 20.6 20.8 23.3 16 23.3C11.3 23.3 7.2 20.6 5 16Z') +
      '<circle cx="16" cy="16" r="3.1"/>',
    terms:
      line('M8 24.8V8.8C8 6.8 9.4 5.5 11.3 5.5H21C23 5.5 24.3 6.8 24.3 8.8V25.8L20.7 23.9L17.6 25.8L14.2 23.9L11 25.8L8 24.8ZM12.3 11H20M12.3 15.6H18.1'),
    devices:
      line('M4.7 18.9V9.4C4.7 7.9 5.7 7 7.2 7H20C21.4 7 22.3 7.9 22.3 9.2V10.7M3.5 21.7H13.3') +
      line('M18.5 13.4H24.9C26.2 13.4 27.2 14.4 27.2 15.7V24.4C27.2 25.8 26.2 26.7 24.9 26.7H18.5C17.2 26.7 16.2 25.8 16.2 24.4V15.7C16.2 14.4 17.2 13.4 18.5 13.4Z') + dot(21.7,23.5,.9),
    plans:
      line('M5 8.5H16M22 8.5H27M5 16H9M15 16H27M5 23.5H18M24 23.5H27') +
      '<circle cx="19" cy="8.5" r="3"/><circle cx="12" cy="16" r="3"/><circle cx="21" cy="23.5" r="3"/>',
    order:
      line('M8.3 6.5V23C8.3 25.4 9.6 26.5 11.8 26.5H23C24.8 26.5 25.9 25.3 25.9 23.6V8.6C25.9 7 24.8 5.7 23.1 5.7H8.4C6.8 5.7 5.8 6.8 5.8 8.3V11H8.2M12.4 11.3H21M12.4 15.8H18.2M15.9 21L17.7 22.8L21.6 18.8'),
    guide:
      line('M4.2 8.7C8.6 7.5 12.8 8.3 16 11C19.2 8.3 23.4 7.5 27.8 8.7V24C23.4 22.8 19.2 23.5 16 26C12.8 23.5 8.6 22.8 4.2 24ZM16 11V25.6'),
    questions:
      line('M26.7 14.8C26.7 20.2 22.4 23.9 16.3 23.9C15.1 23.9 13.9 23.8 12.7 23.5L7.5 26L8.5 21.3C6.5 19.7 5.3 17.5 5.3 14.8C5.3 9.4 9.8 5.8 16 5.8C22.2 5.8 26.7 9.4 26.7 14.8Z') +
      line('M13.9 12.4C14.3 10.6 17.9 10.2 18.5 12.3C19.1 14.3 16.1 14.7 16.1 16.1') + dot(16.1,18.9,.9),
    bonus:
      line('M6.5 15.1H25.5V23.2C25.5 25.1 24.3 26.2 22.4 26.2H9.6C7.7 26.2 6.5 25.1 6.5 23.2ZM4.8 11.8H27.2V15.2H4.8ZM16 12V26') +
      line('M16 11.6C12.2 11.6 8.2 10.5 8.6 7.7C9 5 13.3 4.8 16 11.6C18.7 4.8 23 5 23.4 7.7C23.8 10.5 19.8 11.6 16 11.6Z'),
    copy:
      line('M7 20.6C5.8 20.2 5.2 19.2 5.2 17.9V8.4C5.2 6.6 6.4 5.5 8.2 5.5H17.5C19.1 5.5 20.1 6.2 20.4 7.5') +
      '<rect x="10.6" y="10.5" width="15.3" height="16" rx="3.2"/>',
    back: line('M13.5 7.7L6 15.2Q5.2 16 6 16.8L13.5 24.3M6.4 16H26'),
    enter: line('M25.8 7.7V15.2C25.8 17.2 24.3 18.6 22.2 18.6H6M12.6 12L6 18.6L12.6 25.2'),
    check: line('M5.7 16.6L11.8 22.4Q12.7 23.2 13.6 22.2L26.1 8.9'),
    refresh:
      line('M6 14.1C7 9.4 10.8 6.2 15.7 6.2C19.9 6.2 23.4 8.4 25.2 12M25.6 6.8L25.4 12.3L20 12.1M26 17.9C25 22.6 21.2 25.8 16.3 25.8C12.1 25.8 8.6 23.6 6.8 20M6.4 25.2L6.6 19.7L12 19.9'),
    chevron: line('M12.6 8.1L19.5 15Q20.5 16 19.5 17L12.6 23.9'),
    device:
      '<rect x="8.4" y="4.3" width="15.2" height="23.4" rx="3.6"/>' +
      line('M13.5 7.3H18.5M14.2 24.4H17.8'),
    profile:
      line('M5 17.3C8.5 13.5 12.2 13.5 16 17.3C19.8 21.1 23.5 21.1 27 17.3M5 11.4C8.5 7.6 12.2 7.6 16 11.4C19.8 15.2 23.5 15.2 27 11.4M5 23.2C8.5 19.4 12.2 19.4 16 23.2C19.8 27 23.5 27 27 23.2'),
    close: line('M8.2 8.2L23.8 23.8M23.8 8.2L8.2 23.8'),
    send:
      line('M5.4 13.5L25 6.1C26.1 5.7 26.8 6.4 26.4 7.5L19.7 25.4C19.3 26.5 18.2 26.5 17.7 25.4L14.6 18.4L5.5 15.5C4.3 15.1 4.3 13.9 5.4 13.5ZM15 18.1L21.1 11.8'),
    unlink:
      line('M10.3 18.9L8.9 20.3C7.4 21.8 7.4 24.1 8.9 25.6C10.4 27.1 12.7 27.1 14.2 25.6L18.8 21C20.1 19.7 20.3 17.8 19.4 16.3M21.7 13.1L23.1 11.7C24.6 10.2 24.6 7.9 23.1 6.4C21.6 4.9 19.3 4.9 17.8 6.4L13.2 11C11.9 12.3 11.7 14.2 12.6 15.7M5.3 10.5L8.6 12M8.5 5.2L10 8.5')
  };

  const parsed = new Map();
  const parser = new DOMParser();
  window.keycapIcon = function keycapIcon(name, variant) {
    const soft = variant === 'enamel';
    const family = soft ? enamel : engraved;
    const key = (soft ? 'e:' : 'g:') + name;
    if (parsed.has(key)) return parsed.get(key).cloneNode(true);
    const finish = soft
      ? 'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
      : 'stroke-width="2.05" stroke-linecap="square" stroke-linejoin="bevel"';
    const body = Object.prototype.hasOwnProperty.call(family, name) ? family[name] : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ${finish}>${body}</svg>`;
    const icon = document.importNode(parser.parseFromString(svg, 'image/svg+xml').documentElement, true);
    if (body) parsed.set(key, icon);
    return icon.cloneNode(true);
  };

  // A slow icon download can finish after the form is already on screen.
  for (const slot of document.querySelectorAll('[data-pending-icon]')) {
    slot.append(window.keycapIcon(slot.dataset.pendingIcon, document.documentElement.dataset.edition));
    delete slot.dataset.pendingIcon;
  }
})();
