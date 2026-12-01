'use strict';

// Each diagram uses the same few CSS ink layers. The HUD keeps its base drawing
// while the highlighted widget changes as the player moves through the list.
const previewDrawings = {
  'Map Blip Size': 'city-map',
  'Minimap Blip Size': 'minimap-markers',
  'In-World Marker Size': 'marker-door',
  'Minimap': 'hud minimap',
  'Minimap Size': 'minimap-markers',
  'Compass': 'hud compass',
  'GPS Route': 'gps-route',
  'GPS Turn Indicators': 'gps-turn',
  'In-World Markers': 'markers',
  'Door Markers': 'door',
  'Interaction Markers': 'interaction',
  'Altimeter': 'altimeter',
  'Persistent Center Dot': 'center-dot',
  'Reticle Size': 'street-reticle',
  'Reticle Shape': 'street-reticle',
  'Equipped Reticle Visibility': 'street-reticle',
  'Aiming Reticle Visibility': 'street-reticle',
  'Reticle Messages': 'reticle-messages',
  'Projectile Arc': 'projectile',
  'Weapon Preview': 'hud weapon',
  'Ammo': 'hud ammo',
  'Threat Indicators': 'threat',
  'Damage Region Highlights': 'damage',
  'Ticker Feed': 'hud ticker',
  'Criminal Profile': 'criminal',
  'Relationship': 'relationship',
  'Objective': 'hud objective',
  'Mission Update': 'mission',
  'Area Discovery': 'hud discovery',
  'Area Names': 'hud area',
  'Street Names': 'hud street',
  'Player Vitals': 'hud vitals',
  'Wanted Stars': 'hud wanted',
  'Heat Indicators': 'hud heat',
  'Money': 'hud money',
  'Vehicle Name & Status': 'hud vehicle',
  'In-World Prompts': 'world-prompts',
  'Prompt Visibility': 'prompt-visibility',
  'Mini Game UI': 'mini-game',
  'Bottom Right Prompts': 'hud bottom-prompts',
  'Mini Scoreboard': 'scoreboard',
  'Activity Timers & Stats': 'activity-timers'
};

function settingIllustration(row, currentValue) {
  const label = row.label;
  const effects = {
    'Player Status Effects Intensity': 'status',
    'Hit Effects Intensity': 'hit',
    'Awareness Effects Intensity': 'awareness'
  };
  if (effects[label]) {
    const fraction = Math.max(0, Math.min(1, Number(currentValue) / row.max));
    return '<div aria-hidden="true" class="settings-illustration ip-' + effects[label] +
      '-effect" style="--ip-effect:' + fraction + '"></div>';
  }
  if (['Subtitles', 'Closed Captions', 'Speaker Names', 'Background'].includes(label) || row.id === 'subtitle-size') {
    const backed = label === 'Background' && currentValue !== 'Off';
    const level = row.id === 'subtitle-size' ? row.values.indexOf(currentValue) + 1 :
      prefs.subtitles || (advancedSettings.saved['subtitle-size'] ?? defaults.subtitles - 1) + 1;
    const size = subtitleSizes[level];
    const background = currentValue === 'Opaque' ? '#171019' : '#171019aa';
    return '<span class="ip-subtitle-example' + (backed ? ' is-backed' : '') +
      '" style="--ip-caption-size:' + size + 'px;--ip-caption-back:' + background + '">This is a subtitle.</span>';
  }
  if (label === 'Focus Trail Colorblind Mode') {
    const parts = ['terrain', 'deer', 'left', 'middle', 'right'];
    return '<div aria-hidden="true" class="settings-illustration ip-trail">' +
      parts.map(part => '<i class="ip-trail-' + part + '">' + '<i></i>'.repeat(5) + '</i>').join('') + '</div>';
  }
  if (label === 'High Contrast Shaders' || (label === 'Fill Opacity' && row.when?.label === 'High Contrast Shaders')) {
    const opacity = label === 'Fill Opacity' ? Math.max(0.1, Number(currentValue) / row.max) : 1;
    return '<div aria-hidden="true" class="settings-illustration ip-contrast" style="--ip-contrast-opacity:' + opacity + '">' +
      ['actor', 'civilian', 'target', 'case'].map(part => '<i class="ip-contrast-' + part + '"></i>').join('') + '</div>';
  }
  const drawing = previewDrawings[label];
  if (!drawing) return '';
  return '<div aria-hidden="true" class="settings-illustration">' + drawing.split(' ').map(part =>
    '<span class="ip-geometry ip-' + part + '"><i></i><i></i><i></i></span>').join('') + '</div>';
}
