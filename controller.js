// The surrounding settings pane supplies the diagram’s accessible control labels.
function controllerArt() {
  const parts = [
    'silhouette',
    'chassis',
    'handle-undersides',
    'lower-trim',
    'trigger-left',
    'trigger-glint-left',
    'trigger-right',
    'trigger-glint-right',
    'bridge',
    'touch-bevel',
    'touch-light',
    'left-shell',
    'left-shell-rim',
    'right-shell',
    'right-shell-rim',
    'touch-surface',
    'touch-surface-rim',
    'left-stick-well',
    'right-stick-well',
    'dpad-shadow',
    'dpad-outlines',
    'dpad-caps',
    'dpad-symbols',
    'face-shadow',
    'face-outlines',
    'face-caps',
    'face-symbols',
    'options-shadow',
    'options-outlines',
    'options-caps',
    'option-labels',
    'left-stick',
    'left-stick-reflection',
    'right-stick',
    'right-stick-reflection',
    'speaker',
    'ps-key',
    'ps-inlay',
    'mic-key',
    'mic-inlay'
  ];
  const faces = '<svg class="controller-face-symbols ps-symbol" viewBox="0 0 480 324" focusable="false">' +
    '<use href="#ps-triangle" x="375.5" y="44.5" width="26" height="26"/>' +
    '<use href="#ps-square" x="340.5" y="80" width="26" height="26"/>' +
    '<use href="#ps-circle" x="410.5" y="80" width="26" height="26"/>' +
    '<use href="#ps-cross" x="375.5" y="115" width="26" height="26"/></svg>';
  const surfaces = parts.map(part => part === 'face-symbols' ? faces : '<i class="controller-' + part + '"></i>').join('');
  return '<div class="controller-art" aria-hidden="true"><span class="controller-drawing">' + surfaces + '</span></div>';
}
