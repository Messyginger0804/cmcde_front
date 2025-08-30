export const TRUCK_SECTIONS = {
  'Front of Truck': 'Front of Truck',
  'Cab/Driver Area': 'Cab/Driver Area',
  'Driver Side': 'Driver Side',
  'Passenger Side': 'Passenger Side',
  'Rear of Truck': 'Rear of Truck',
  'Top/Roof': 'Top/Roof',
  'Underside/Bottom': 'Underside/Bottom'
};

export const SECTION_PARTS = {
  
  'Front of Truck': [
    'Top Hood Panel',
    'Center Bumper',
    'LT Bumper End',
    'RT Bumper End',
    'Grille',
    'LT Headlamp',
    'RT Headlamp',
  ],

  'Cab/Driver Area': [
    'Windshield',
    'Cab Back Panel',
  ],

  'Driver Side': [
    'LT Fender',
    'LT Fender Extension',
    'LT Cowl Panel',
    'LT Step/Running Board',
    'LT Fairing',
    'LT Mid Fairing',
    'LT End Fairing',
    'LT Door',
    'LT Sleeper Panel',
    'LT Cab Extender',
    'LT Cab Ext Upper',
    'LT Side Marker/Reflector',
  ],

  'Passenger Side': [
    'RT Fender',
    'RT Fender Extension',
    'RT Cowl Panel',
    'RT Step/Running Board',
    'RT Fairing',
    'RT Mid Fairing',
    'RT End Fairing',
    'RT Door',
    'RT Sleeper Panel',
    'RT Cab Extender',
    'RT Cab Ext Upper',
    'RT Side Marker/Reflector',
  ],

  'Rear of Truck': [
    'Sleeper Back Panel',
    'Rear Bumper/ICC Bumper',
    'LT Tail Lamp',
    'RT Tail Lamp',
    'License Plate Bracket',
    'Rear Step',
    'LT Mud Flap Hanger',
    'RT Mud Flap Hanger',
  ],
  'Top/Roof': [
    'Roof Panel',
    'Sleeper Roof Panel',
    'Sun Visor',
    'Roof Air Deflector',
    'Clearance Lights',
    'Marker Lights',
  ],
  'Underside/Bottom': [
    'LT Step Bracket',
    'RT Step Bracket',
    'LT Splash Shield',
    'RT Splash Shield',
    'Underbody Fairing Panel',
  ]
};

export const COMMON_PARTS = {
  'Front of Truck': [
    'Center Bumper',
    'LT Bumper End',
    'RT Bumper End',
    'Grille',
    'LT Headlamp',
    'RT Headlamp',
    'Top Hood Panel',
  ],
  'Cab/Driver Area': [
    'Windshield',
  ],
  'Driver Side': [
    'LT Fender',
    'LT Door',
    'LT Fairing',
    'LT Step/Running Board',
  ],
  'Passenger Side': [
    'RT Fender',
    'RT Door',
    'RT Fairing',
    'RT Step/Running Board',
  ],
  'Rear of Truck': [
    'Rear Bumper/ICC Bumper',
    'LT Tail Lamp',
    'RT Tail Lamp',
    'License Plate Bracket',
  ],
  'Top/Roof': [
    'Sun Visor',
    'Roof Air Deflector',
  ],
  'Underside/Bottom': [
    'LT Step Bracket',
    'RT Step Bracket',
  ],
};


export const PART_ALIASES = {
  'LT Headlamp': ['Left Headlight', 'Left Head Lamp'],
  'RT Headlamp': ['Right Headlight', 'Right Head Lamp'],
  'Rear Bumper/ICC Bumper': ['Rear Impact Guard', 'ICC Bar', 'DOT Bumper'],
  'Side Marker/Reflector': ['Marker Light', 'Side Reflector'],
  'LT Side Marker/Reflector': ['Left Marker Light', 'Left Side Reflector'],
  'RT Side Marker/Reflector': ['Right Marker Light', 'Right Side Reflector'],
  'Sun Visor': ['Roof Visor'],
  'Top Hood Panel': ['Hood Top Panel', 'Hood Skin'],
  'Grille': ['Front Grill'],
  'LT Bumper End': ['Left Bumper End Cap'],
  'RT Bumper End': ['Right Bumper End Cap'],
  'LT Step/Running Board': ['Left Step'],
  'RT Step/Running Board': ['Right Step'],
  'Sleeper Back Panel': ['Sleeper Rear Panel'],
  'LT Fender Extension': ['Left Fender Extension'],
  'RT Fender Extension': ['Right Fender Extension'],
  'LT Cowl Panel': ['Left Cowl Panel'],
  'RT Cowl Panel': ['Right Cowl Panel'],
  'LT Cab Extender': ['Left Cab Extender'],
  'RT Cab Extender': ['Right Cab Extender'],
  'LT Cab Ext Upper': ['Left Cab Ext Upper'],
  'RT Cab Ext Upper': ['Right Cab Ext Upper'],
};


export const TRUCK_PARTS = {};
Object.values(SECTION_PARTS).forEach(parts => {
  parts.forEach(part => {
    TRUCK_PARTS[part] = part;
  });
});

export const DAMAGE_TYPES = {
  'Dent': 'Dent',
  'Scratch': 'Scratch',
  'Scrape': 'Scrape',
  'Gouge': 'Gouge',
  'Crack': 'Crack',
  'Hole/Puncture': 'Hole/Puncture',
  'Rust': 'Rust',
  'Corrosion': 'Corrosion',
  'Paint Damage': 'Paint Damage',
  'Paint Fade': 'Paint Fade',
  'Paint Chips': 'Paint Chips',
  'Clear Coat Damage': 'Clear Coat Damage',
  'Chrome Damage': 'Chrome Damage',
  'Collision Damage': 'Collision Damage',
  'Impact Damage': 'Impact Damage',
  'Hail Damage': 'Hail Damage',
  'Weather Damage': 'Weather Damage',
  'Road Debris Damage': 'Road Debris Damage',
  'Stone Chips': 'Stone Chips',
  'Broken': 'Broken',
  'Missing': 'Missing',
  'Bent': 'Bent',
  'Twisted': 'Twisted',
  'Warped': 'Warped',
  'Wear': 'Wear',
  'Other': 'Other'
};

export const SEVERITY_LEVELS = {
  'Minor': 'Minor',
  'Moderate': 'Moderate', 
  'Severe': 'Severe',
  'Critical': 'Critical'
};


export const PART_CATEGORIES = {
  'Front of Truck': SECTION_PARTS['Front of Truck'],
  'Cab/Driver Area': SECTION_PARTS['Cab/Driver Area'],
  'Side of Truck': SECTION_PARTS['Side of Truck'],
  'Rear of Truck': SECTION_PARTS['Rear of Truck'],
  'Top/Roof': SECTION_PARTS['Top/Roof'],
  'Underside/Bottom': SECTION_PARTS['Underside/Bottom']
};