const test = require('node:test');
const assert = require('node:assert/strict');

const { filterPoolByRegion, generateBoard, generateRoomCode } = require('../gameLogic');

test('generateBoard returns exactly 16 items by default', () => {
  const board = generateBoard(filterPoolByRegion('all'));
  assert.equal(board.length, 16);
});

test('region filtered pool includes only all + selected region', () => {
  const southPool = filterPoolByRegion('south');
  assert.ok(southPool.length > 0);
  for (const item of southPool) {
    assert.ok(item.regions.includes('all') || item.regions.includes('south'));
  }
});

test('room code generation uses requested length', () => {
  const code = generateRoomCode(6);
  assert.equal(code.length, 6);
});
