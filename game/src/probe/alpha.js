// Probe alpha: written through the eval bridge with two string literals.
export const ALPHA_ONE = 'first alpha line';
export const ALPHA_TWO = 'second alpha line';
export const ALPHA_THREE = 'third alpha line';
export function alphaProbe() {
  return ALPHA_ONE + ALPHA_TWO + ALPHA_THREE;
}
