(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KeyboardLayouts = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function key(code, label, x, y, w, h, extra) {
    const item = {
      code,
      label,
      x,
      y,
      w: w !== undefined ? w : 4,
      h: h !== undefined ? h : 1,
    };
    if (extra) {
      if (extra.sub) item.sub = extra.sub;
      if (extra.variant) item.variant = extra.variant;
    }
    return item;
  }

  function rowSeq(specs, startX, y) {
    const out = [];
    let x = startX;
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const w = s.w !== undefined ? s.w : 4;
      const h = s.h !== undefined ? s.h : 1;
      out.push(key(s.code, s.label, x, y, w, h, s));
      x += w;
    }
    return out;
  }

  const NUMBER_ROW_KEYS = [
    { code: 'Backquote', label: '`', sub: '~' },
    { code: 'Digit1', label: '1', sub: '!' },
    { code: 'Digit2', label: '2', sub: '@' },
    { code: 'Digit3', label: '3', sub: '#' },
    { code: 'Digit4', label: '4', sub: '$' },
    { code: 'Digit5', label: '5', sub: '%' },
    { code: 'Digit6', label: '6', sub: '^' },
    { code: 'Digit7', label: '7', sub: '&' },
    { code: 'Digit8', label: '8', sub: '*' },
    { code: 'Digit9', label: '9', sub: '(' },
    { code: 'Digit0', label: '0', sub: ')' },
    { code: 'Minus', label: '-', sub: '_' },
    { code: 'Equal', label: '=', sub: '+' },
  ];

  const QWERTY_TOP = [
    { code: 'KeyQ', label: 'Q' },
    { code: 'KeyW', label: 'W' },
    { code: 'KeyE', label: 'E' },
    { code: 'KeyR', label: 'R' },
    { code: 'KeyT', label: 'T' },
    { code: 'KeyY', label: 'Y' },
    { code: 'KeyU', label: 'U' },
    { code: 'KeyI', label: 'I' },
    { code: 'KeyO', label: 'O' },
    { code: 'KeyP', label: 'P' },
    { code: 'BracketLeft', label: '[', sub: '{' },
    { code: 'BracketRight', label: ']', sub: '}' },
  ];

  const QWERTY_HOME = [
    { code: 'KeyA', label: 'A' },
    { code: 'KeyS', label: 'S' },
    { code: 'KeyD', label: 'D' },
    { code: 'KeyF', label: 'F' },
    { code: 'KeyG', label: 'G' },
    { code: 'KeyH', label: 'H' },
    { code: 'KeyJ', label: 'J' },
    { code: 'KeyK', label: 'K' },
    { code: 'KeyL', label: 'L' },
    { code: 'Semicolon', label: ';', sub: ':' },
    { code: 'Quote', label: "'", sub: '"' },
  ];

  const QWERTY_BOTTOM = [
    { code: 'KeyZ', label: 'Z' },
    { code: 'KeyX', label: 'X' },
    { code: 'KeyC', label: 'C' },
    { code: 'KeyV', label: 'V' },
    { code: 'KeyB', label: 'B' },
    { code: 'KeyN', label: 'N' },
    { code: 'KeyM', label: 'M' },
    { code: 'Comma', label: ',', sub: '<' },
    { code: 'Period', label: '.', sub: '>' },
    { code: 'Slash', label: '/', sub: '?' },
  ];

  function buildFunctionRow(y) {
    return [
      key('Escape', 'Esc', 0, y, 4, 1),
      ...rowSeq(
        [
          { code: 'F1', label: 'F1' },
          { code: 'F2', label: 'F2' },
          { code: 'F3', label: 'F3' },
          { code: 'F4', label: 'F4' },
        ],
        8,
        y
      ),
      ...rowSeq(
        [
          { code: 'F5', label: 'F5' },
          { code: 'F6', label: 'F6' },
          { code: 'F7', label: 'F7' },
          { code: 'F8', label: 'F8' },
        ],
        26,
        y
      ),
      ...rowSeq(
        [
          { code: 'F9', label: 'F9' },
          { code: 'F10', label: 'F10' },
          { code: 'F11', label: 'F11' },
          { code: 'F12', label: 'F12' },
        ],
        44,
        y
      ),
    ];
  }

  function buildStandardMainKeys(options) {
    const isIso = Boolean(options && options.iso);
    const hasFunctionRow = Boolean(options && options.hasFunctionRow);
    const baseRow = hasFunctionRow ? 1 : 0;
    const keys = [];

    if (hasFunctionRow) {
      keys.push(...buildFunctionRow(0));
    }

    // Number row
    keys.push(
      ...rowSeq(NUMBER_ROW_KEYS, 0, baseRow),
      key('Backspace', 'Backspace', 52, baseRow, 8, 1)
    );

    // Top alpha row
    keys.push(
      key('Tab', 'Tab', 0, baseRow + 1, 6, 1),
      ...rowSeq(QWERTY_TOP, 6, baseRow + 1)
    );
    if (isIso) {
      keys.push(
        key('Enter', 'Enter', 55, baseRow + 1, 5, 2, { variant: 'iso-enter' })
      );
    } else {
      keys.push(key('Backslash', '\\', 54, baseRow + 1, 6, 1, { sub: '|' }));
    }

    // Home alpha row
    keys.push(
      key('CapsLock', 'Caps', 0, baseRow + 2, 7, 1),
      ...rowSeq(QWERTY_HOME, 7, baseRow + 2)
    );
    if (isIso) {
      keys.push(key('IntlHash', '#', 51, baseRow + 2, 4, 1, { sub: '~' }));
    } else {
      keys.push(key('Enter', 'Enter', 51, baseRow + 2, 9, 1));
    }

    // Bottom alpha row
    if (isIso) {
      keys.push(
        key('ShiftLeft', 'Shift', 0, baseRow + 3, 5, 1),
        key('IntlBackslash', '\\', 5, baseRow + 3, 4, 1, { sub: '|' }),
        ...rowSeq(QWERTY_BOTTOM, 9, baseRow + 3),
        key('ShiftRight', 'Shift', 49, baseRow + 3, 11, 1)
      );
    } else {
      keys.push(
        key('ShiftLeft', 'Shift', 0, baseRow + 3, 9, 1),
        ...rowSeq(QWERTY_BOTTOM, 9, baseRow + 3),
        key('ShiftRight', 'Shift', 49, baseRow + 3, 11, 1)
      );
    }

    // Bottom modifier row
    keys.push(
      ...rowSeq(
        [
          { code: 'ControlLeft', label: 'Ctrl', w: 5 },
          { code: 'MetaLeft', label: 'Win', w: 5 },
          { code: 'AltLeft', label: 'Alt', w: 5 },
          { code: 'Space', label: 'Space', w: 25 },
          { code: 'AltRight', label: 'Alt', w: 5 },
          { code: 'MetaRight', label: 'Win', w: 5 },
          { code: 'ContextMenu', label: 'Menu', w: 5 },
          { code: 'ControlRight', label: 'Ctrl', w: 5 },
        ],
        0,
        baseRow + 4
      )
    );

    return keys;
  }

  function buildNavSection() {
    return {
      id: 'nav',
      cols: 12,
      rows: 6,
      keys: [
        key('PrintScreen', 'PrtSc', 0, 0, 4, 1),
        key('ScrollLock', 'ScrLk', 4, 0, 4, 1),
        key('Pause', 'Pause', 8, 0, 4, 1),
        key('Insert', 'Ins', 0, 1, 4, 1),
        key('Home', 'Home', 4, 1, 4, 1),
        key('PageUp', 'PgUp', 8, 1, 4, 1),
        key('Delete', 'Del', 0, 2, 4, 1),
        key('End', 'End', 4, 2, 4, 1),
        key('PageDown', 'PgDn', 8, 2, 4, 1),
        key('ArrowUp', 'Up', 4, 4, 4, 1),
        key('ArrowLeft', 'Left', 0, 5, 4, 1),
        key('ArrowDown', 'Down', 4, 5, 4, 1),
        key('ArrowRight', 'Right', 8, 5, 4, 1),
      ],
    };
  }

  function buildNumpadSection() {
    return {
      id: 'numpad',
      cols: 16,
      rows: 6,
      keys: [
        key('NumLock', 'Num', 0, 1, 4, 1),
        key('NumpadDivide', '/', 4, 1, 4, 1),
        key('NumpadMultiply', '*', 8, 1, 4, 1),
        key('NumpadSubtract', '-', 12, 1, 4, 1),
        key('Numpad7', '7', 0, 2, 4, 1),
        key('Numpad8', '8', 4, 2, 4, 1),
        key('Numpad9', '9', 8, 2, 4, 1),
        key('NumpadAdd', '+', 12, 2, 4, 2),
        key('Numpad4', '4', 0, 3, 4, 1),
        key('Numpad5', '5', 4, 3, 4, 1),
        key('Numpad6', '6', 8, 3, 4, 1),
        key('Numpad1', '1', 0, 4, 4, 1),
        key('Numpad2', '2', 4, 4, 4, 1),
        key('Numpad3', '3', 8, 4, 4, 1),
        key('NumpadEnter', 'Enter', 12, 4, 4, 2),
        key('Numpad0', '0', 0, 5, 8, 1),
        key('NumpadDecimal', '.', 8, 5, 4, 1),
      ],
    };
  }

  function buildCompact75Keys() {
    const keys = [];
    // Row 0: Esc + F1..F12 + PrtSc + Pause + Del (64 cols)
    keys.push(
      key('Escape', 'Esc', 0, 0, 4, 1),
      ...rowSeq(
        [
          { code: 'F1', label: 'F1' },
          { code: 'F2', label: 'F2' },
          { code: 'F3', label: 'F3' },
          { code: 'F4', label: 'F4' },
          { code: 'F5', label: 'F5' },
          { code: 'F6', label: 'F6' },
          { code: 'F7', label: 'F7' },
          { code: 'F8', label: 'F8' },
          { code: 'F9', label: 'F9' },
          { code: 'F10', label: 'F10' },
          { code: 'F11', label: 'F11' },
          { code: 'F12', label: 'F12' },
          { code: 'PrintScreen', label: 'PrtSc' },
          { code: 'Pause', label: 'Pause' },
          { code: 'Delete', label: 'Del' },
        ],
        4,
        0
      )
    );

    // Row 1
    keys.push(
      ...rowSeq(NUMBER_ROW_KEYS, 0, 1),
      key('Backspace', 'Backspace', 52, 1, 8, 1),
      key('Home', 'Home', 60, 1, 4, 1)
    );

    // Row 2
    keys.push(
      key('Tab', 'Tab', 0, 2, 6, 1),
      ...rowSeq(QWERTY_TOP, 6, 2),
      key('Backslash', '\\', 54, 2, 6, 1, { sub: '|' }),
      key('PageUp', 'PgUp', 60, 2, 4, 1)
    );

    // Row 3
    keys.push(
      key('CapsLock', 'Caps', 0, 3, 7, 1),
      ...rowSeq(QWERTY_HOME, 7, 3),
      key('Enter', 'Enter', 51, 3, 9, 1),
      key('PageDown', 'PgDn', 60, 3, 4, 1)
    );

    // Row 4
    keys.push(
      key('ShiftLeft', 'Shift', 0, 4, 9, 1),
      ...rowSeq(QWERTY_BOTTOM, 9, 4),
      key('ShiftRight', 'Shift', 49, 4, 7, 1),
      key('ArrowUp', 'Up', 56, 4, 4, 1),
      key('End', 'End', 60, 4, 4, 1)
    );

    // Row 5
    keys.push(
      ...rowSeq(
        [
          { code: 'ControlLeft', label: 'Ctrl', w: 5 },
          { code: 'MetaLeft', label: 'Win', w: 5 },
          { code: 'AltLeft', label: 'Alt', w: 5 },
          { code: 'Space', label: 'Space', w: 25 },
          { code: 'AltRight', label: 'Alt', w: 4 },
          { code: 'ContextMenu', label: 'Menu', w: 4 },
          { code: 'ControlRight', label: 'Ctrl', w: 4 },
          { code: 'ArrowLeft', label: 'Left', w: 4 },
          { code: 'ArrowDown', label: 'Down', w: 4 },
          { code: 'ArrowRight', label: 'Right', w: 4 },
        ],
        0,
        5
      )
    );

    return keys;
  }

  function buildCompact65Keys() {
    const keys = [];
    // Row 0: Esc + 1..= + Backspace + Del (64 cols)
    keys.push(
      key('Escape', 'Esc', 0, 0, 4, 1),
      ...rowSeq(NUMBER_ROW_KEYS.slice(1), 4, 0),
      key('Backspace', 'Backspace', 52, 0, 8, 1),
      key('Delete', 'Del', 60, 0, 4, 1)
    );

    // Row 1
    keys.push(
      key('Tab', 'Tab', 0, 1, 6, 1),
      ...rowSeq(QWERTY_TOP, 6, 1),
      key('Backslash', '\\', 54, 1, 6, 1, { sub: '|' }),
      key('PageUp', 'PgUp', 60, 1, 4, 1)
    );

    // Row 2
    keys.push(
      key('CapsLock', 'Caps', 0, 2, 7, 1),
      ...rowSeq(QWERTY_HOME, 7, 2),
      key('Enter', 'Enter', 51, 2, 9, 1),
      key('PageDown', 'PgDn', 60, 2, 4, 1)
    );

    // Row 3
    keys.push(
      key('ShiftLeft', 'Shift', 0, 3, 9, 1),
      ...rowSeq(QWERTY_BOTTOM, 9, 3),
      key('ShiftRight', 'Shift', 49, 3, 7, 1),
      key('ArrowUp', 'Up', 56, 3, 4, 1),
      key('End', 'End', 60, 3, 4, 1)
    );

    // Row 4
    keys.push(
      ...rowSeq(
        [
          { code: 'ControlLeft', label: 'Ctrl', w: 5 },
          { code: 'MetaLeft', label: 'Win', w: 5 },
          { code: 'AltLeft', label: 'Alt', w: 5 },
          { code: 'Space', label: 'Space', w: 25 },
          { code: 'AltRight', label: 'Alt', w: 4 },
          { code: 'ContextMenu', label: 'Menu', w: 4 },
          { code: 'ControlRight', label: 'Ctrl', w: 4 },
          { code: 'ArrowLeft', label: 'Left', w: 4 },
          { code: 'ArrowDown', label: 'Down', w: 4 },
          { code: 'ArrowRight', label: 'Right', w: 4 },
        ],
        0,
        4
      )
    );

    return keys;
  }

  function buildCompact60Keys() {
    const keys = buildStandardMainKeys({ iso: false, hasFunctionRow: false });
    // Replace Backquote with Esc in 60% top-left? Keep Backquote or Esc; standard 60% uses Esc at top-left.
    keys[0] = key('Escape', 'Esc', 0, 0, 4, 1);
    return keys;
  }

  const LAYOUTS = {
    'full-ansi': {
      id: 'full-ansi',
      name: '100% Full (ANSI)',
      sections: [
        {
          id: 'main',
          cols: 60,
          rows: 6,
          keys: buildStandardMainKeys({ iso: false, hasFunctionRow: true }),
        },
        buildNavSection(),
        buildNumpadSection(),
      ],
    },
    'full-iso': {
      id: 'full-iso',
      name: '100% Full (ISO)',
      sections: [
        {
          id: 'main',
          cols: 60,
          rows: 6,
          keys: buildStandardMainKeys({ iso: true, hasFunctionRow: true }),
        },
        buildNavSection(),
        buildNumpadSection(),
      ],
    },
    'tkl-ansi': {
      id: 'tkl-ansi',
      name: 'TKL 80% (ANSI)',
      sections: [
        {
          id: 'main',
          cols: 60,
          rows: 6,
          keys: buildStandardMainKeys({ iso: false, hasFunctionRow: true }),
        },
        buildNavSection(),
      ],
    },
    'tkl-iso': {
      id: 'tkl-iso',
      name: 'TKL 80% (ISO)',
      sections: [
        {
          id: 'main',
          cols: 60,
          rows: 6,
          keys: buildStandardMainKeys({ iso: true, hasFunctionRow: true }),
        },
        buildNavSection(),
      ],
    },
    'compact-75': {
      id: 'compact-75',
      name: '75% Compact',
      sections: [
        {
          id: 'main',
          cols: 64,
          rows: 6,
          keys: buildCompact75Keys(),
        },
      ],
    },
    'compact-65': {
      id: 'compact-65',
      name: '65% Compact',
      sections: [
        {
          id: 'main',
          cols: 64,
          rows: 5,
          keys: buildCompact65Keys(),
        },
      ],
    },
    'compact-60': {
      id: 'compact-60',
      name: '60% Compact',
      sections: [
        {
          id: 'main',
          cols: 60,
          rows: 5,
          keys: buildCompact60Keys(),
        },
      ],
    },
  };

  const OS_LEGENDS = {
    win: {
      MetaLeft: 'Win',
      MetaRight: 'Win',
      AltLeft: 'Alt',
      AltRight: 'Alt',
      Backspace: 'Backspace',
      Enter: 'Enter',
    },
    mac: {
      MetaLeft: 'Cmd',
      MetaRight: 'Cmd',
      AltLeft: 'Option',
      AltRight: 'Option',
      Backspace: 'Delete',
      Enter: 'Return',
    },
    linux: {
      MetaLeft: 'Super',
      MetaRight: 'Super',
      AltLeft: 'Alt',
      AltRight: 'Alt',
      Backspace: 'Backspace',
      Enter: 'Enter',
    },
  };

  function getLayout(layoutId) {
    return LAYOUTS[layoutId] || LAYOUTS['full-ansi'];
  }

  function getLayoutCodes(layoutId) {
    const layout = getLayout(layoutId);
    const codes = new Set();
    for (let i = 0; i < layout.sections.length; i++) {
      const section = layout.sections[i];
      for (let j = 0; j < section.keys.length; j++) {
        codes.add(section.keys[j].code);
      }
    }
    return codes;
  }

  function resolveKeyLabel(keyObj, osMode) {
    const map = OS_LEGENDS[osMode] || OS_LEGENDS.win;
    if (map[keyObj.code]) {
      return map[keyObj.code];
    }
    return keyObj.label;
  }

  return {
    LAYOUTS,
    OS_LEGENDS,
    getLayout,
    getLayoutCodes,
    resolveKeyLabel,
  };
});
