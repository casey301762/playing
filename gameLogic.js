const REGIONS = {
  all: "All US",
  northeast: "Northeast",
  south: "South",
  midwest: "Midwest",
  west: "West",
};

const ITEM_POOL = [
  { label: "Water Tower", icon: "🗼", regions: ["all"] },
  { label: "Barn", icon: "🏚️", regions: ["all"] },
  { label: "Wind Turbine", icon: "💨", regions: ["midwest", "west"] },
  { label: "Cactus", icon: "🌵", regions: ["west", "south"] },
  { label: "Snowplow", icon: "🚜", regions: ["northeast", "midwest"] },
  { label: "Pickup Truck", icon: "🛻", regions: ["all"] },
  { label: "Motorcycle", icon: "🏍️", regions: ["all"] },
  { label: "School Bus", icon: "🚌", regions: ["all"] },
  { label: "Fire Truck", icon: "🚒", regions: ["all"] },
  { label: "Train Crossing Sign", icon: "🚧", regions: ["all"] },
  { label: "Bridge", icon: "🌉", regions: ["all"] },
  { label: "Tunnel", icon: "🕳️", regions: ["northeast", "west"] },
  { label: "State Trooper Car", icon: "🚓", regions: ["all"] },
  { label: "Billboard", icon: "📢", regions: ["all"] },
  { label: "Waffle House", icon: "🧇", regions: ["south"] },
  { label: "In-N-Out", icon: "🍔", regions: ["west"] },
  { label: "Cracker Barrel", icon: "🛢️", regions: ["south", "midwest"] },
  { label: "Dairy Queen", icon: "🍦", regions: ["midwest", "south"] },
  { label: "Rest Area Sign", icon: "🪧", regions: ["all"] },
  { label: "Farm Animal", icon: "🐄", regions: ["all"] },
  { label: "Tesla Supercharger", icon: "🔌", regions: ["all"] },
  { label: "Gas Station", icon: "⛽", regions: ["all"] },
  { label: "Semi Truck", icon: "🚛", regions: ["all"] },
  { label: "Roundabout", icon: "🔄", regions: ["all"] },
  { label: "Lighthouse", icon: "🌊", regions: ["northeast"] },
  { label: "State Plate: California", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Texas", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Florida", icon: "🚘", regions: ["all"] },
  { label: "State Plate: New York", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Maine", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Arizona", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Ohio", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Washington", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Colorado", icon: "🚘", regions: ["all"] },
  { label: "State Plate: Illinois", icon: "🚘", regions: ["all"] },
  { label: "Waterfall Sign", icon: "💧", regions: ["northeast", "west"] },
  { label: "National Park Sign", icon: "🏞️", regions: ["west", "south"] },
  { label: "Silo", icon: "🏗️", regions: ["midwest", "south"] },
  { label: "Palm Tree", icon: "🌴", regions: ["south", "west"] },
  { label: "Mountain View", icon: "⛰️", regions: ["west", "northeast"] },
];

function filterPoolByRegion(region) {
  if (!region || region === "all") {
    return ITEM_POOL;
  }
  return ITEM_POOL.filter((item) => item.regions.includes("all") || item.regions.includes(region));
}

function randomItem(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateBoard(pool, size = 16) {
  return Array.from({ length: size }, () => randomItem(pool));
}

function generateRoomCode(length = 5) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
}

module.exports = {
  REGIONS,
  ITEM_POOL,
  filterPoolByRegion,
  generateBoard,
  generateRoomCode,
  randomItem,
};
