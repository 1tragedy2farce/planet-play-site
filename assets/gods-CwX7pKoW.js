var e=`export type God = 'apollo' | 'artemis' | 'athena' | 'atlas' | 'demeter' | 'hephaestus' | 'hermes' | 'minotaur' | 'pan' | 'prometheus' | 'ares' | 'charon' | 'chronus' | 'hera' | 'hestia' | 'hypnus' | 'limus' | 'persephone' | 'poseidon' | 'triton' | 'zeus'
export interface GodInfo { name: string; title: string; when: string; power: string; simple: boolean }
/** The God Powers, in our own words. \`simple\` marks the ten Simple Gods. */
export const GODS: Record<God, GodInfo> = {
  apollo: { name: 'Apollo', title: 'Music', when: 'Your Move', power: 'You may move onto a space with an opponent’s Worker, who goes to the space you left.', simple: true },
  artemis: { name: 'Artemis', title: 'The Hunt', when: 'Your Move', power: 'Your Worker may move a second time, but not back to where it began.', simple: true },
  athena: { name: 'Athena', title: 'Wisdom', when: 'Opponent’s Turn', power: 'If one of your Workers moved up on your last turn, opponents cannot move up.', simple: true },
  atlas: { name: 'Atlas', title: 'Holds up the sky', when: 'Your Build', power: 'You may build a dome at any level.', simple: true },
  demeter: { name: 'Demeter', title: 'The Harvest', when: 'Your Build', power: 'You may build a second time, but on another space.', simple: true },
  hephaestus: { name: 'Hephaestus', title: 'The Forge', when: 'Your Build', power: 'You may put a second block, not a dome, on top of your first one.', simple: true },
  hermes: { name: 'Hermes', title: 'Travel', when: 'Your Turn', power: 'If your Workers stay on their level, both may move as often as you like, or not at all. Then either one builds.', simple: true },
  minotaur: { name: 'Minotaur', title: 'The Bull', when: 'Your Move', power: 'You may move onto an opponent’s Worker and push it one space straight back, if that space is free.', simple: true },
  pan: { name: 'Pan', title: 'The Wild', when: 'Win Condition', power: 'You also win if your Worker moves down two or more levels.', simple: true },
  prometheus: { name: 'Prometheus', title: 'Friend of mankind', when: 'Your Turn', power: 'If your Worker does not move up, it may build before moving as well as after.', simple: true },
  ares: { name: 'Ares', title: 'War', when: 'End of Your Turn', power: 'You may take away a free block, not a dome, next to your Worker that did not move.', simple: false },
  charon: { name: 'Charon', title: 'The Ferryman', when: 'Your Move', power: 'Before you move, you may put a neighboring opponent’s Worker on the opposite side of yours, if that space is free.', simple: false },
  chronus: { name: 'Chronus', title: 'Time', when: 'Win Condition', power: 'You also win when there are five Complete Towers.', simple: false },
  hera: { name: 'Hera', title: 'Marriage', when: 'Opponent’s Turn', power: 'Opponents cannot win by moving to a space at the edge of the board.', simple: false },
  hestia: { name: 'Hestia', title: 'Hearth and Home', when: 'Your Build', power: 'You may build a second time, but not at the edge of the board.', simple: false },
  hypnus: { name: 'Hypnus', title: 'Sleep', when: 'Opponent’s Turn', power: 'If one of an opponent’s Workers is higher than their others, it cannot move.', simple: false },
  limus: { name: 'Limus', title: 'Famine', when: 'Opponent’s Turn', power: 'Opponents cannot build next to your Workers, except a dome that makes a Complete Tower.', simple: false },
  persephone: { name: 'Persephone', title: 'Spring', when: 'Opponent’s Turn', power: 'Opponents have to move up if they can.', simple: false },
  poseidon: { name: 'Poseidon', title: 'The Sea', when: 'End of Your Turn', power: 'If your Worker that did not move is on the ground, it may build up to three times.', simple: false },
  triton: { name: 'Triton', title: 'The Waves', when: 'Your Move', power: 'Each time your Worker moves to a space at the edge of the board, it may move again.', simple: false },
  zeus: { name: 'Zeus', title: 'The Sky', when: 'Your Build', power: 'Your Worker may build a block under itself.', simple: false },
}
export const ALL = Object.keys(GODS) as God[]
export const SIMPLE = ALL.filter((g) => GODS[g].simple)
`;export{e as default};