// Probe six: a patch block carried inside a shell command heredoc.
export const P6_A = 'alpha line here';
export const P6_B = 'beta line here';
export const P6_C = 'gamma line here';
export function probeSix() {
  return P6_A + P6_B + P6_C;
}
