function secureRandomIndex(maxExclusive) {
  const range = 0x100000000;
  const limit = range - (range % maxExclusive);
  const randomValues = new Uint32Array(1);
  let value;

  do {
    crypto.getRandomValues(randomValues);
    value = randomValues[0];
  } while (value >= limit);

  return value % maxExclusive;
}

export function createSattoloCycle(items) {
  if (items.length < 2) {
    throw new Error('A draw requires at least two members.');
  }

  const cycle = [...items];
  for (let index = cycle.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomIndex(index);
    [cycle[index], cycle[swapIndex]] = [cycle[swapIndex], cycle[index]];
  }

  return cycle;
}
