// Scenery is decorative. All shapes and shading are painted by CSS on the HD stage.
const sceneryLayers = {
  violet: [],
  settings: ['frond-edges', 'palm-fronds', 'palm-ink'],
  pool: ['ladder-steel', 'water-edge', 'pool-tiles', 'pool-chrome', 'float-wash', 'float-body', 'float-neck', 'float-beak', 'float-shadow', 'float-shadow-deep'],
  boulevard: ['facade-outline', 'facade-windows', 'facade-stone', 'facade-fins'],
  waterway: ['gator-outline', 'gator-body', 'gator-hide', 'gator-scales', 'gator-snout', 'gator-teeth'],
};

function scenery(theme) {
  const layers = sceneryLayers[theme];
  if (!Array.isArray(layers)) return '';
  const shapes = layers.map(name => '<i class="scene-' + name + '"></i>').join('');
  return '<div class="scenery scenery--' + theme + '" aria-hidden="true">' + shapes + '</div>';
}
