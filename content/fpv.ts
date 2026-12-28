// FPV-Sim. Numbers measured 2026-12-27.
// Never here: real drone brands, names of other games, "out on Steam".

export type Room = { id: string; floor: number; name: string; line: string; world: "neon" | "gothic" };

/** Bottom to top by real floor height (metres, checked in the game's code). Clip and still: /video/fpv/<id>.mp4 / .webp */
const rooms: Room[] = [
  { id: "gate", floor: 7, world: "gothic", name: "The gate", line: "Chains, banners, torches. The way in." },
  { id: "crypt", floor: 8, world: "gothic", name: "Crypt", line: "Open tombs, and something glowing under the floor." },
  { id: "forest", floor: 14, world: "gothic", name: "Gothic forest", line: "Stone bridges under a red moon." },
  { id: "nave", floor: 15, world: "gothic", name: "The nave", line: "The rose window, lit from behind." },
  { id: "blades", floor: 22, world: "gothic", name: "Hall of blades", line: "Pendulums cross the hall. Find the gap." },
  { id: "market", floor: 70, world: "neon", name: "Market", line: "Noodle stalls and paper lanterns under a concrete dome. The city starts here." },
  { id: "arcade", floor: 70, world: "neon", name: "Arcade", line: "Same level as the market. Every cabinet is still on." },
  { id: "slums", floor: 80, world: "neon", name: "Slums", line: "Shacks and rope bridges hung between the towers." },
  { id: "subway", floor: 87, world: "neon", name: "Subway", line: "Tagged trains, a dark platform, water coming through the ceiling." },
  { id: "well", floor: 98, world: "neon", name: "Neon well", line: "A shaft of lit panels, close to a hundred metres up." },
];

export const fpv = {
  status: "In progress", since: "since September 2026",
  sourceNote: "The game is still in development and the source is private. The showcase repo follows how it is built.",
  hero: {
    kicker: "Unity 6, C#",
    lead: "You fly a drone up through one vertical district. Gothic halls at the bottom, a neon city on top.",
  },
  climb: { title: "Bottom to top", lead: "Ten of the 46 rooms, by real floor height. Scroll down, go up." },
  rooms,
  captureNote: "Camera fly-throughs on a set path, captured inside the game. Build of 27 Dec 2026.",
  measuredAt: "2026-12-27",
  /** Set as one big sentence. */
  district: [
    { v: "46", k: "rooms," }, { v: "27", k: "moving mechanisms," }, { v: "9", k: "hazards," },
    { v: "8", k: "wind zones," }, { v: "28", k: "things to collect and" }, { v: "8", k: "drones to do it with." },
  ],
  code: {
    title: "What it is made of",
    parts: [
      { k: "Python tools for models and maps", v: 32298 },
      { k: "Unity scripts, C#", v: 29106 },
      { k: "Flight physics with tests, C#", v: 4940 },
      { k: "Shaders", v: 4166 },
    ],
    facts: [
      { v: "1 ms", k: "physics step" },
      { v: "64", k: "physics tests, all passing" },
      { v: "200 / s", k: "black-box samples of every flight" },
      { v: "4.3 ms", k: "median frame, RTX 4060 Ti at 1600 × 900" },
      { v: "490", k: "commits since 17 Sep 2026" },
    ],
  },
  pipeline: [
    { id: "py", step: "Python reference", file: "flight_model.py", body: "The core flight model has a readable Python reference. It runs without a GPU, so the physics can be checked anywhere." },
    { id: "golden", step: "Golden vectors", file: "golden test vectors", body: "Its outputs are frozen as golden test vectors. Wind and damage have their own." },
    { id: "cs", step: "C# engine", file: "same equations", body: "The game's physics library implements the same equations and has to match the golden vectors within set tolerances." },
  ],
  tuner: "A tuning tool searches P and D gains against a target step response, with its own targets for each drone class.",
  features: [
    { id: "pid", title: "PID tuning tool", body: "Searches gains by step response: how fast it gets to 90 % of the target, and how far it overshoots." },
    { id: "rates", title: "Acro rates", body: "Two rate types to choose from, Actual and Betaflight. This is the Betaflight curve." },
    { id: "sag", title: "Voltage sag", body: "The battery drops under load, so a punch-out feels different at the end of a pack." },
    { id: "vrs", title: "Vortex ring state", body: "Descend straight into your own downwash and the drone loses lift, like the real thing." },
  ],
  rates: { rcRate: 1.0, superRate: 0.7, expo: 0.0 },
  hardware: "A real FPV radio over USB, with configurable rates and key bindings.",
  stack: "Built with Unity 6 (URP), C#, Python and Blender, on Linux.",
};
