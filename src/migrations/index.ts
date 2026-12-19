import * as migration_20261219_213107_initial from './20261219_213107_initial';

export const migrations = [
  {
    up: migration_20261219_213107_initial.up,
    down: migration_20261219_213107_initial.down,
    name: '20261219_213107_initial'
  },
];
