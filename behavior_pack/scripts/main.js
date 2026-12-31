import { world, system } from "@minecraft/server";

const MIN_ORE_Y = 90;
const MIN_SURFACE_Y = MIN_ORE_Y - 1;
const CHUNK_RADIUS = 1;
const CHECK_INTERVAL_TICKS = 200;

const ALLOWED_SURFACES = new Set([
  "minecraft:stone",
  "minecraft:snow",
  "minecraft:snow_layer"
]);

function chunkPropertyKey(chunkX, chunkZ) {
  return `solaris:solar_ore_v1_${chunkX}_${chunkZ}`;
}

function shuffledColumns(chunkX, chunkZ) {
  const columns = [];

  for (let localX = 0; localX < 16; localX++) {
    for (let localZ = 0; localZ < 16; localZ++) {
      columns.push({
        x: chunkX * 16 + localX,
        z: chunkZ * 16 + localZ
      });
    }
  }

  for (let i = columns.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [columns[i], columns[j]] = [columns[j], columns[i]];
  }

  return columns;
}

function processChunk(dimension, chunkX, chunkZ) {
  const propertyKey = chunkPropertyKey(chunkX, chunkZ);

  if (world.getDynamicProperty(propertyKey) === true) {
    return;
  }

  const chunkCenter = {
    x: chunkX * 16 + 8,
    y: MIN_ORE_Y,
    z: chunkZ * 16 + 8
  };

  if (!dimension.isChunkLoaded(chunkCenter)) {
    return;
  }

  // Each chunk receives a random amount: zero, one, or two ores.
  const desiredOres = Math.floor(Math.random() * 3);

  if (desiredOres === 0) {
    world.setDynamicProperty(propertyKey, true);
    return;
  }

  let placedOres = 0;
  const columns = shuffledColumns(chunkX, chunkZ);

  for (const column of columns) {
    if (placedOres >= desiredOres) {
      break;
    }

    try {
      const surface = dimension.getTopmostBlock(
        { x: column.x, z: column.z },
        MIN_SURFACE_Y
      );

      if (!surface || !ALLOWED_SURFACES.has(surface.typeId)) {
        continue;
      }

      const oreLocation = {
        x: column.x,
        y: surface.location.y + 1,
        z: column.z
      };

      if (oreLocation.y < MIN_ORE_Y) {
        continue;
      }

      const targetBlock = dimension.getBlock(oreLocation);

      // Only place into open air, never replace terrain or player blocks.
      if (!targetBlock || !targetBlock.isAir) {
        continue;
      }

      // Full sky light ensures the ore remains visibly exposed.
      if (dimension.getSkyLightLevel(oreLocation) < 15) {
        continue;
      }

      targetBlock.setType("solaris:solar_ore");
      placedOres++;
    } catch {
      // Ignore unavailable columns and continue checking this chunk.
    }
  }

  // Mark only after the loaded chunk has been checked completely.
  world.setDynamicProperty(propertyKey, true);
}

function scanLoadedChunks() {
  for (const player of world.getAllPlayers()) {
    if (player.dimension.id !== "minecraft:overworld") {
      continue;
    }

    const chunkX = Math.floor(player.location.x / 16);
    const chunkZ = Math.floor(player.location.z / 16);

    for (let offsetX = -CHUNK_RADIUS; offsetX <= CHUNK_RADIUS; offsetX++) {
      for (let offsetZ = -CHUNK_RADIUS; offsetZ <= CHUNK_RADIUS; offsetZ++) {
        processChunk(
          player.dimension,
          chunkX + offsetX,
          chunkZ + offsetZ
        );
      }
    }
  }
}

world.afterEvents.worldLoad.subscribe(() => {
  system.runInterval(() => {
    try {
      scanLoadedChunks();
    } catch {
      // A temporary chunk-loading issue must not stop future scans.
    }
  }, CHECK_INTERVAL_TICKS);
});
