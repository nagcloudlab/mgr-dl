/* Teaching depth per chapter (§12). Shown in curriculum.json and the trainer's course map — never on the learner canvas.
   CORE        on the essential path; every learner needs it
   DEEP_DIVE   the full mathematics behind a CORE idea; skip for a short course
   EXPERIMENT  mainly a hands-on investigation of ideas already taught
   OPTIONAL    enrichment beyond the essential path                                     */
const DEPTH = {
  25: 'DEEP_DIVE', 32: 'DEEP_DIVE', 44: 'DEEP_DIVE', 53: 'DEEP_DIVE', 57: 'DEEP_DIVE', 60: 'DEEP_DIVE', 66: 'DEEP_DIVE', 70: 'DEEP_DIVE',
  17: 'EXPERIMENT', 23: 'EXPERIMENT', 34: 'EXPERIMENT', 42: 'EXPERIMENT', 54: 'EXPERIMENT', 75: 'EXPERIMENT',
  61: 'OPTIONAL', 62: 'OPTIONAL', 72: 'OPTIONAL', 76: 'OPTIONAL', 77: 'OPTIONAL', 78: 'OPTIONAL', 79: 'OPTIONAL',
};
module.exports = (n) => DEPTH[n] || 'CORE';
