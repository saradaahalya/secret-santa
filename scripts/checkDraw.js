import assert from 'node:assert/strict';
import { createSattoloCycle } from '../src/drawUtils.js';

for (let size = 2; size <= 30; size += 1) {
  const members = Array.from({ length: size }, (_, index) => `member-${index}`);

  for (let trial = 0; trial < 100; trial += 1) {
    const cycle = createSattoloCycle(members);
    const nextMember = new Map(
      cycle.map((member, index) => [member, cycle[(index + 1) % cycle.length]]),
    );

    assert.equal(cycle.length, size);
    for (const member of members) {
      assert.notEqual(nextMember.get(member), member);
    }

    const visited = new Set();
    let member = cycle[0];
    for (let step = 0; step < size; step += 1) {
      assert.equal(visited.has(member), false);
      visited.add(member);
      member = nextMember.get(member);
    }
    assert.equal(member, cycle[0]);
    assert.equal(visited.size, size);
  }
}

console.log('Sattolo draw checks passed for sizes 2 through 30.');
