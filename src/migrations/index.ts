import * as migration_20261219_213107_initial from './20261219_213107_initial';
import * as migration_20261224_123901_images_cafezinho from './20261224_123901_images_cafezinho';

export const migrations = [
  {
    up: migration_20261219_213107_initial.up,
    down: migration_20261219_213107_initial.down,
    name: '20261219_213107_initial',
  },
  {
    up: migration_20261224_123901_images_cafezinho.up,
    down: migration_20261224_123901_images_cafezinho.down,
    name: '20261224_123901_images_cafezinho'
  },
];
