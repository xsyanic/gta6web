'use strict';

const settingsTabs = (() => {
  function choice(label, values, initial, description, extra) {
    return { label, values, initial, description, ...extra };
  }
  function slider(label, max, initial, description, extra) {
    return { label, max, initial, description, ...extra };
  }
  function switchRow(label, enabled, description, extra) {
    return choice(label, ['Off', 'On'], Number(enabled), description, extra);
  }
  function group(name, rows) {
    return { name, rows };
  }

  const holdPress = ['Hold', 'Press'];
  const orientation = ['Default', 'Invert Vertical', 'Invert Horizontal', 'Invert Both'];
  const size = ['Default', 'Large'];
  const displayModes = ['On', 'Dynamic', 'Off'];
  const lockOn = { when: { label: 'Targeting', value: 'Lock-On' } };
  const highContrast = { when: { label: 'High Contrast Shaders', value: 'On' } };
  const schemes = ['Default', 'Classic', 'Left-Handed'];
  const contexts = ['On Foot', 'Aiming', 'Melee', 'Land / Water Vehicles', 'Aircraft', 'Bicycle'];

  return [
    {
      name: 'Control Scheme',
      groups: [
        group('Input Method', [
          choice('Input Method', ['Keyboard', 'Controller'], 0, 'Choose how to navigate menus.', { id: 'input-method' }),
          { label: 'Pair Controller', id: 'pair-controller', when: { label: 'Input Method', value: 'Controller' } }
        ]),
        group('Control Scheme', [
          choice('Control Scheme', schemes, 0, 'Choose your controller layout.', { when: { label: 'Input Method', value: 'Controller' } }),
          { label: 'Menu controls', id: 'menu-bindings', when: { label: 'Input Method', value: 'Keyboard' } }
        ]),
        group('Preview', contexts.map(label => ({ label, preview: true, description: 'Preview the controller layout.' })))
      ]
    },
    {
      name: 'Controller',
      groups: [
        group('Aim & Look Sensitivity', [
          slider('Horizontal Look Sensitivity', 14, 7, 'The sensitivity of the horizontal camera speed when using the right stick to look around.'),
          slider('Vertical Look Sensitivity', 14, 7, 'The sensitivity of the vertical camera speed when using the right stick to look around.'),
          slider('Horizontal Aim Sensitivity', 14, 7, 'The sensitivity of the horizontal camera speed when using the right stick while aiming.'),
          slider('Vertical Aim Sensitivity', 14, 7, 'The sensitivity of the vertical camera speed when using the right stick while aiming.'),
          slider('Look Acceleration', 14, 7, 'How quickly camera movement reaches full speed when looking around.'),
          slider('Aim Acceleration', 14, 7, 'How quickly camera movement reaches full speed while aiming.'),
          choice('Aim Response Curve', ['Standard', 'Linear', 'Precision', 'Aggressive'], 0, 'How the right stick responds while aiming.', {
            details: [
              'Aim responsiveness is balanced between speed and precision.',
              'Aim responsiveness matches how far the stick is pushed.',
              'Aiming is slower when the stick is partially pushed and speeds up near the edge.',
              'Aiming responds quickly, even when the stick is partially pushed.'
            ]
          })
        ]),
        group('Inverted Controls', [
          choice('Look', orientation, 0, 'Choose the direction of the camera when using the right stick to look around.'),
          choice('Movement', orientation, 0, 'Choose the direction of movement when using the left stick.'),
          choice('3D Map Rotation', orientation, 0, 'Choose the direction of the camera when using the stick to rotate the 3D map.'),
          switchRow('Aircraft Movement', true, 'Inverts vertical stick movement when controlling an aircraft.')
        ]),
        group('DualSense® Wireless Controller Features', [
          slider('Vibration & Haptics Strength', 10, 10, 'The strength of controller vibration and haptic feedback.'),
          slider('Deadzone (Left Stick)', 10, 4, 'How far you have to move the left stick to register movement. A higher deadzone can reduce stick drift.'),
          slider('Deadzone (Right Stick)', 10, 4, 'How far you have to move the right stick to register movement. A higher deadzone can reduce stick drift.'),
          switchRow('Adaptive Triggers Resistance', true, 'Applies resistance to the triggers during certain actions.'),
          switchRow('Adaptive Triggers Vibration', true, 'Adds vibration feedback to the adaptive triggers.'),
          switchRow('Adaptive Speed Limiter', true, 'Applies trigger resistance to help maintain your speed while driving.'),
          choice('Touch Pad Button', ['Map', 'Camera View'], 0, 'Choose whether pressing the touch pad opens the map or toggles the camera view.'),
          switchRow('Light Bar Effect', true, 'Changes the color of the controller light bar during gameplay.')
        ])
      ]
    },
    {
      name: 'Gameplay',
      groups: [
        group('Combat', [
          choice('Targeting', ['Lock-On', 'Partial', 'Free Aim'], 1, 'Choose your preference for aiming lock-on.', {
            details: ['Aiming will always attempt to lock on to the nearest target.', 'Aiming will move towards a nearby target but will not lock on.', 'Aiming will never lock on to a target.']
          }),
          slider('Aim Assist Strength', 4, 4, 'Slows down the movement of the reticle while aiming at a target.'),
          slider('Lock-On Time', 8, 4, 'The length of time your aim stays locked to a target.', lockOn),
          switchRow('Lock-On Target Switch', false, 'Allows you to switch between nearby targets while locked on.', lockOn),
          switchRow('Shooting Assist', true, 'Assists with shooting nearby targets.'),
          switchRow('Drive-By Assist', true, 'While driving, firing a weapon auto-aims at nearby targets.'),
          switchRow('Quick Draw', true, 'Lets you quickly draw a holstered weapon.'),
          choice('Cover Selection', ['Camera & Movement', 'Movement'], 0, 'Choose whether the camera orientation is considered when finding a position to take cover.'),
          choice('Holster in Vehicle', ['Automatic', 'Manual'], 0, 'Choose how to holster drawn weapons while in a vehicle and out of combat.')
        ]),
        group('Movement', [
          choice('Movement Speed', ['Walk', 'Fast Walk', 'Run', 'Sprint'], 0, 'The maximum movement speed when the left stick is fully pushed.'),
          choice('Combat Movement Speed', ['Walk', 'Fast Walk', 'Run'], 1, 'The maximum movement speed during combat. Your default movement speed will override this setting if it is faster.'),
          switchRow('Stand & Sprint', false, 'Allows you to start sprinting directly from a crouch.')
        ]),
        group('Accessibility', [
          choice('Tap Assist', ['Off', '2×', '3×', '4×', 'Hold'], 0, 'Choose how to complete actions requiring repeated presses. A single press can register as multiple presses, or can be swapped to a hold.'),
          choice('Hold Delay', ['Off', ...Array.from({ length: 10 }, (_, i) => ((i + 1) / 10).toFixed(1) + ' s')], 0, 'Delays holds to avoid accidental presses.'),
          choice('Hold Assist', ['Off', 'Short', 'Medium', 'Long'], 0, 'Adjusts how long a button must be held to complete a hold action.'),
          choice('Focus', ['L3 + R3', 'R3'], 0, 'Assign the input for using focus and combat focus.'),
          choice('Directional Button Actions', holdPress, 0, 'Choose how to activate directional button actions.'),
          choice('Aiming', holdPress, 0, 'Choose whether to hold or press the aim button.'),
          choice('Interact', holdPress, 0, 'Choose whether you hold or press the button when interacting with people and items.'),
          choice('Loadout', holdPress, 0, 'Choose how to access your loadout.'),
          choice('Fishing', ['Rotate', 'Hold', 'Press'], 0, 'Choose how to reel in a fish.'),
          choice('Nitrous', holdPress, 0, 'Choose how to activate nitrous while driving.'),
          switchRow('Simplified Mini Games', false, 'Simplifies the controls for mini games.'),
          choice('Auto Drive', ['Restricted', 'Unrestricted'], 0, 'Drives you automatically to your set destination while in cinematic camera.'),
          switchRow('Auto Equip Helmet', false, 'Automatically equips a helmet when riding a motorcycle.'),
          switchRow('Accessible Combat', false, 'Reduces the difficulty of combat encounters.'),
          switchRow('Reduced Vehicle Damage', false, 'Reduces damage taken by your vehicle.')
        ])
      ]
    },
    {
      name: 'Display',
      groups: [
        group('Display', [
          { label: 'Brightness Calibration', open: 'brightness', description: 'Adjust the brightness of your game.' },
          { label: 'Safe Zone', open: 'safe-zone', description: 'Adjust the boundaries of the visible screen area.' }
        ]),
        group('Visual Effects', [
          slider('Player Status Effects Intensity', 5, 5, 'The strength of visual effects that indicate your character’s condition.'),
          slider('Hit Effects Intensity', 5, 5, 'The strength of visual effects when taking damage.'),
          slider('Awareness Effects Intensity', 5, 5, 'The strength of effects that show awareness of nearby threats.'),
          slider('Motion Blur Strength', 10, 3, 'The intensity of motion blur effects when moving your character or the camera quickly.'),
          switchRow('Dismemberment', true, 'Displays dismemberment effects.'),
          choice('Blood & Gore Intensity', ['Low', 'Medium', 'High'], 2, 'The intensity of blood and gore effects.'),
          choice('Flashbang', ['Bright', 'Dark'], 0, 'Choose whether flashbangs display a bright or a dark flash.'),
          switchRow('Focus Trail Colorblind Mode', false, 'Applies boosted colors on trails to assist with visibility and colorblindness.'),
          switchRow('Brightness Reduction', false, 'Reduces the brightness of intense visual effects.')
        ]),
        group('High Contrast Shaders', [
          switchRow('High Contrast Shaders', false, 'Applies high contrast colors to entities and interactables in the world.'),
          slider('Fill Opacity', 10, 10, 'The opacity of the high contrast fill.', highContrast)
        ])
      ]
    },
    {
      name: 'UI',
      groups: [
        group('Scaling & Readability', [
          choice('Language', ['English', 'Français', 'Deutsch', 'Italiano', 'Español', 'Español (Latinoamérica)', 'Português', 'Polski', 'Русский', '한국어', '日本語', '中文'], 0, 'The language of the UI.'),
          choice('UI Text Size', ['Small', 'Medium', 'Large', 'Largest'], 0, 'The size of text, icons, and button prompts.', { id: 'ui-text-size' }),
          choice('Color Adjustments', ['Off', 'Protanopia', 'Deuteranopia', 'Tritanopia'], 0, 'Adjusts UI colors to help distinguish information.'),
          choice('Map Blip Size', size, 0, 'The size of blips on the map.'),
          choice('Minimap Blip Size', size, 0, 'The size of blips on the minimap.'),
          choice('In-World Marker Size', size, 0, 'The size of in-world markers and blips on the compass.')
        ]),
        group('Subtitles & Captions', [
          choice('Subtitles', ['Off', 'Mission Only', 'All'], 1, 'Choose which dialogue appears in subtitles.', { id: 'subtitles' }),
          choice('Closed Captions', ['Off', 'Sound Effects', 'Music', 'All'], 0, 'Displays captions for music and sound effects.'),
          choice('Size', ['Small', 'Medium', 'Large'], 0, 'The size of subtitles and closed captions.', { id: 'subtitle-size' }),
          switchRow('Speaker Names', true, 'Displays the name of the character in subtitles and closed captions.'),
          choice('Background', ['Off', 'Translucent', 'Opaque'], 0, 'Displays a background behind subtitles and closed captions.')
        ]),
        group('Navigation', [
          choice('Minimap', displayModes, 1, 'Choose when the minimap displays on the HUD.'),
          choice('Minimap Size', size, 0, 'The size of the minimap on the HUD.'),
          choice('Compass', displayModes, 2, 'Choose when the compass displays on the HUD.'),
          switchRow('GPS Route', true, 'Displays the GPS route to your destination.'),
          choice('GPS Turn Indicators', ['On', 'Intersections', 'Off'], 0, 'Choose when to display upcoming directions on the HUD when in a vehicle.'),
          choice('In-World Markers', displayModes, 0, 'Choose when navigation markers appear in the world.'),
          choice('Door Markers', displayModes, 0, 'Choose when markers appear at doors you can enter.'),
          switchRow('Interaction Markers', true, 'Displays a marker near things that can be interacted with.'),
          switchRow('Altimeter', true, 'Displays altitude information while flying.')
        ]),
        group('Reticle', [
          switchRow('Persistent Center Dot', false, 'Displays a dot at the center of the screen.'),
          switchRow('Reticle Hit Markers', true, 'Shows hit markers around the reticle when damaging targets.'),
          choice('Reticle Size', size, 0, 'The size of the aiming reticle.'),
          choice('Reticle Shape', ['Complex', 'Simple', 'Dot', 'Cross'], 0, 'The shape of the aiming reticle.'),
          slider('Equipped Reticle Visibility', 10, 10, 'The visibility of the reticle with a weapon equipped.'),
          slider('Aiming Reticle Visibility', 10, 10, 'The visibility of the reticle while aiming.'),
          switchRow('Reticle Messages', true, 'Displays score updates near the reticle during activities, such as at shooting ranges.'),
          choice('Projectile Arc', ['Off (Toggle On)', 'On (Toggle Off)', 'Always On', 'Always Off'], 0, 'Choose when the predicted path of a thrown projectile appears.')
        ]),
        group('Combat', [
          switchRow('Weapon Preview', true, 'Displays your selected weapon on the HUD.'),
          switchRow('Ammo', true, 'Displays your ammunition count.'),
          switchRow('Threat Indicators', true, 'Displays the direction of nearby threats.'),
          switchRow('Damage Region Highlights', true, 'Highlights the region where damage is received.')
        ]),
        group('HUD Notifications', [
          switchRow('Ticker Feed', true, 'Displays updates in the ticker feed.'),
          switchRow('Criminal Profile', true, 'Displays changes to Jason and Lucia’s criminal profiles.'),
          switchRow('Relationship', true, 'Displays updates to Jason and Lucia’s relationship.'),
          switchRow('Help Text', true, 'Displays help messages during gameplay.'),
          switchRow('Reminder Tips', true, 'Displays reminders for previously introduced controls and activities.'),
          switchRow('Objective', true, 'Displays the current objective.'),
          switchRow('Mission Update', true, 'Displays updates to your active mission.'),
          switchRow('Phone Notifications', true, 'Displays notifications from your phone.'),
          switchRow('Area Discovery', true, 'Displays a notification when you discover a new area.'),
          switchRow('Area Names', true, 'Displays the area name on the HUD when you cross an area boundary.'),
          switchRow('Street Names', false, 'Displays the street name on the HUD when you enter a different street.')
        ]),
        group('Progress Notifications', [
          switchRow('Progress Notifications', true, 'Displays progress updates on the HUD.'),
          switchRow('Weapons', false, 'Displays a notification when a new weapon is discovered.'),
          switchRow('Vehicles', false, 'Displays a notification when a new vehicle is discovered.'),
          switchRow('Animals', false, 'Displays a notification when a new animal is discovered.'),
          switchRow('Collections', true, 'Displays updates to your collections.'),
          switchRow('Stunts', true, 'Displays a notification when a stunt is completed.'),
          switchRow('Basketball', true, 'Displays basketball progress notifications.'),
          switchRow('Challenges', true, 'Displays a notification when a challenge is completed.'),
          switchRow('Map Updates', true, 'Displays a notification when a new location or task is added.')
        ]),
        group('Player & Vehicle Status', [
          switchRow('Player Vitals', true, 'Displays meters for your health, stamina, and focus.'),
          switchRow('Wanted Stars', true, 'Displays your wanted level.'),
          switchRow('Heat Indicators', true, 'Displays heat indicators on the HUD.'),
          switchRow('Money', true, 'Displays how much money you have on the HUD.'),
          switchRow('Vehicle Name & Status', true, 'Displays information about your current vehicle.')
        ]),
        group('Prompts', [
          switchRow('In-World Prompts', true, 'Displays prompts for actions that can be performed with or near you.'),
          slider('Prompt Visibility', 10, 7, 'The visibility of prompts when they are hidden behind your character.'),
          choice('Vehicle Prompt', ['Off', 'Dynamic', 'On'], 0, 'Displays a prompt on vehicles that can be entered.'),
          switchRow('Mini Game UI', true, 'Displays instructional prompts for actions such as hotwiring, lockpicking, and cloning keys.'),
          switchRow('Bottom Right Prompts', true, 'Displays contextual controls in the bottom right of the screen.'),
          switchRow('Prompt Pinning', true, 'Allows action prompts to remain pinned on screen.')
        ]),
        group('Activities', [
          switchRow('Mini Scoreboard', true, 'Displays a small scoreboard during activities.'),
          switchRow('Central Messages', true, 'Displays activity messages in the center of the screen.'),
          switchRow('Activity Timers & Stats', true, 'Displays timers and statistics for the current activity.')
        ]),
        group('Units of Measurement', [
          choice('Distance', ['Metric', 'Imperial'], 1, 'The units used to measure distance and height.'),
          choice('Weight', ['Kilograms', 'Pounds'], 1, 'The unit of measurement used for weight.'),
          choice('Temperature', ['Celsius', 'Fahrenheit'], 1, 'The unit of measurement used for temperature.'),
          choice('Clock Format', ['12 Hour', '24 Hour'], 0, 'The clock format used for time.')
        ])
      ]
    },
    {
      name: 'Camera',
      groups: [
        group('On Foot', [
          choice('Height (On Foot)', ['Low', 'Medium', 'High'], 1, 'The camera height while on foot.'),
          slider('Horizontal Follow Speed', 10, 10, 'The horizontal speed of the camera when returning behind your character while on foot.'),
          slider('Vertical Follow Speed', 10, 10, 'The vertical speed of the camera when returning behind your character while on foot.')
        ]),
        group('Land & Water Vehicles', [
          choice('Height (All Vehicles)', ['Low', 'Medium', 'High'], 1, 'The camera height while using a land or water vehicle.'),
          slider('Horizontal Follow Speed (Driver)', 10, 10, 'The horizontal speed of the camera when returning behind your character while driving a land or water vehicle.'),
          slider('Vertical Follow Speed (Driver)', 10, 10, 'The vertical speed of the camera when returning behind your character while driving a land or water vehicle.'),
          slider('Follow Delay (Driver)', 10, 0, 'The delay before the camera returns behind your vehicle while driving.'),
          slider('Horizontal Follow Speed (Passenger)', 10, 4, 'The horizontal speed of the camera when returning behind your character as a passenger in a land or water vehicle.'),
          slider('Vertical Follow Speed (Passenger)', 10, 4, 'The vertical speed of the camera when returning behind your character as a passenger in a land or water vehicle.'),
          slider('Follow Delay (Passenger)', 10, 10, 'The delay before the camera returns behind your vehicle while riding as a passenger.')
        ]),
        group('Comfort', [
          switchRow('Camera Preferences', true, 'Remembers your camera preferences in different situations, such as on foot, in vehicles, on bikes, in boats, or in aircraft.'),
          switchRow('Weapon Sway', true, 'Applies weapon sway when aiming.'),
          switchRow('Camera Shake', true, 'Allows camera shake during movement and impacts.'),
          slider('Camera Bob', 10, 10, 'The intensity of camera bob while moving.'),
          choice('Phone Display', ['Default', 'First Person'], 0, 'Choose the point of view when using the phone.')
        ]),
        group('Aircraft', [
          slider('Horizontal Follow Speed', 10, 5, 'The horizontal speed of the camera when returning behind your character while flying an aircraft.'),
          slider('Vertical Follow Speed', 10, 5, 'The vertical speed of the camera when returning behind your character while flying an aircraft.'),
          switchRow('Follow Roll', true, 'Allows the camera to follow the roll of your aircraft.'),
          slider('Follow Roll Speed', 10, 5, 'How quickly the camera follows your aircraft’s roll.'),
          slider('Roll Deadzone Range', 10, 10, 'The size of the deadzone applied to the aircraft’s roll. The camera will align to the horizon inside this deadzone.')
        ]),
        group('Underwater', [
          slider('Horizontal Follow Speed', 10, 2, 'The horizontal speed of the camera when returning behind your character underwater.')
        ]),
        group('Cinematic', [
          slider('Cinematic Kill Shot Frequency', 5, 3, 'The frequency of slow motion, cinematic views during certain kills.'),
          slider('Cinematic Vehicle Crash Frequency', 5, 3, 'The frequency of slow motion, cinematic views during certain vehicle crashes.'),
          switchRow('Idle Camera', true, 'Switches to cinematic views when you have been inactive for a while.')
        ])
      ]
    },
    {
      name: 'Audio',
      groups: [
        group('Setup', [
          switchRow('Mono Audio', false, 'Combines left and right audio into one channel.'),
          switchRow('Tinnitus Reduction', false, 'Reduces ringing effects after explosions.'),
          switchRow('Controller Speaker', true, 'Plays the cop radio, phone, GPS, and some mini game audio through your controller speaker.'),
          switchRow('Controller Cop Scanner', false, 'Plays cop scanner audio through the controller speaker.', { when: { label: 'Controller Speaker', value: 'On' } }),
          choice('GPS Voice', ['On', 'Tones', 'Voice', 'Off'], 3, 'Choose the audio type for GPS directions while driving.'),
          switchRow('Mute Licensed Music', false, 'Mutes licensed music. Captions can still display when music is muted.', { id: 'mute-licensed-music' }),
          choice('Vehicle Radio', ['Default', 'On', 'Off'], 0, 'Choose whether the radio is on or off when you enter a vehicle.')
        ]),
        group('Volume', [
          slider('Master Volume', 10, 10, 'The overall volume of all audio.', { id: 'master-volume' }),
          slider('SFX', 10, 10, 'The volume of sound effects.'),
          slider('UI', 10, 10, 'The volume of the UI.'),
          slider('Dialogue', 10, 10, 'The volume of dialogue.'),
          slider('Music', 10, 10, 'The volume of music.', { id: 'music-volume' }),
          slider('Media', 10, 10, 'The volume of media audio.')
        ]),
        group('Narration', [
          switchRow('Screen Narration', false, 'Narrates on-screen text for most menus and UI. Only available in English.', { id: 'screen-narration' })
        ])
      ]
    }
  ];
})();
