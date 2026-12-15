// Probe beta: written through the eval bridge with a named constant.
export const BETA_ONE = 'first beta line';
export const BETA_TWO = 'second beta line';
export const BETA_THREE = 'third beta line';
export function betaProbe() {
  return BETA_ONE + BETA_TWO + BETA_THREE;
}
