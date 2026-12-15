// A note kept beside the clock rules: what each second of the run is for.
export const CLOCK_NOTE = {
  find: 'a find pays five seconds back',
  miss: 'a miss takes four seconds away',
  hint: 'a hint costs nine seconds and rings one change',
};

/** The footer line under the clock, built from the rules above. */
export function clockLine(bonus, miss, hint) {
  return '+' + bonus + 's a find · -' + miss + 's a miss · ' + hint + 's a hint';
}
