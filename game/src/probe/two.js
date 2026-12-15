// Probe two: authored through the eval tool calling tool.write.
export const TWO_A = 'alpha probe';
export const TWO_B = 'beta probe';
export const TWO_C = 'gamma probe';
export function probeTwo() {
  return TWO_A + TWO_B + TWO_C;
}
