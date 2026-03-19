// ── Profile ───────────────────────────────────────────────────────────────────
export const profileImages = [
  require('../assets/public/profile/profile-1.jpg'),
  require('../assets/public/profile/profile-2.jpg'),
  require('../assets/public/profile/profile-3.jpg'),
];

// ── Projects — keyed by project id ───────────────────────────────────────────
export const projectImages: Record<string, any[]> = {
  // Work
  w1: [
    require('../assets/public/projects/fdt/fdt-1.jpg'),
    require('../assets/public/projects/fdt/fdt-2.jpg'),
  ],
  // Academic
  a1: [
    require('../assets/public/projects/bird/bird-1.jpg'),
    require('../assets/public/projects/bird/bird-2.jpg'),
    require('../assets/public/projects/bird/bird-3.jpg'),
    require('../assets/public/projects/bird/bird-4.jpg'),
    require('../assets/public/projects/bird/bird-5.jpg'),
    require('../assets/public/projects/bird/bird-6.jpg'),
  ],
  a2: [
    require('../assets/public/projects/ecu/ecu-1.jpg'),
    require('../assets/public/projects/ecu/ecu-2.jpg'),
  ],
  a3: [
    require('../assets/public/projects/antropo/antropo-1.png'),
    require('../assets/public/projects/antropo/antropo-2.jpg'),
    require('../assets/public/projects/antropo/antropo-3.jpg'),
    require('../assets/public/projects/antropo/antropo-4.jpg'),
  ],
  a4: [
    require('../assets/public/projects/ble/ble-1.jpg'),
    require('../assets/public/projects/ble/ble-2.jpg'),
    require('../assets/public/projects/ble/ble-3.jpg'),
    require('../assets/public/projects/ble/ble-4.jpg'),
  ],
  a5: [
    require('../assets/public/projects/thesis/thesis-1.png'),
    require('../assets/public/projects/thesis/thesis-2.png'),
    require('../assets/public/projects/thesis/thesis-3.png'),
  ],
  a6: [
    require('../assets/public/projects/ecs/ecs-1.jpg'),
    require('../assets/public/projects/ecs/ecs-2.jpg'),
    require('../assets/public/projects/ecs/ecs-3.jpg'),
    require('../assets/public/projects/ecs/ecs-4.jpg'),
  ],
  // Event
  e1: [
    require('../assets/public/projects/pkm/pkm-1.jpg'),
    require('../assets/public/projects/pkm/pkm-2.jpg'),
    require('../assets/public/projects/pkm/pkm-3.jpg'),
    require('../assets/public/projects/pkm/pkm-4.jpg'),
    require('../assets/public/projects/pkm/pkm-5.jpg'),
  ],
  e2: [
    require('../assets/public/projects/epw/epw-1.jpg'),
    require('../assets/public/projects/epw/epw-2.jpg'),
    require('../assets/public/projects/epw/epw-3.jpg'),
  ],
  e3: [
    require('../assets/public/projects/epw/epw-1.jpg'),
    require('../assets/public/projects/epw/epw-2.jpg'),
    require('../assets/public/projects/epw/epw-3.jpg'),
  ],
};

// ── Experience — keyed by experience id ──────────────────────────────────────
export const expImages: Record<string, any[]> = {
  '2': [  // ECPS Lab
    require('../assets/public/experience/ecs/ecs-1.jpg'),
    require('../assets/public/experience/ecs/ecs-2.jpg'),
    require('../assets/public/experience/ecs/ecs-3.jpg'),
    require('../assets/public/experience/ecs/ecs-4.jpg'),
    require('../assets/public/experience/ecs/ecs-5.jpg'),
    require('../assets/public/experience/ecs/ecs-6.jpg'),
  ],
  '3': [  // TDC
    require('../assets/public/experience/tdc/tdc-1.png'),
    require('../assets/public/experience/tdc/tdc-2.png'),
  ],
  '4': [  // Cakrawala Ilmiah
    require('../assets/public/experience/cakil/cakil-1.png'),
  ],
  '5': [  // MeeraTV
    require('../assets/public/experience/meera/meera-1.png'),
    require('../assets/public/experience/meera/meera-2.png'),
    require('../assets/public/experience/meera/meera-3.png'),
  ],
};
