import { begin, end, m, c } from './stage.js';
import { person, drawPerson, animal, drawAnimal, hand } from './art.js';
export function figs({ t }) {
  begin({ x: 500, y: 580, z: 1 });
  const ks = ['abrao', 'sarai', 'lo', 'servo', 'serva', 'canaanite'];
  ks.forEach((k, i) => drawPerson(m, person(k), t, { x: 90 + (i % 3) * 300, y: 380 + Math.floor(i / 3) * 420, s: .95, staff: i == 0, back: false, walk: i == 2 }));
  drawAnimal(m, animal('sheep'), t, { x: 120, y: 1100, s: 1.2 }); drawAnimal(m, animal('donkey'), t, { x: 500, y: 1100, s: 1.2 });
  drawPerson(m, person('abrao'), t, { x: 850, y: 1100, s: .95, back: true, staff: true, arms: .8 });
  end();
}
