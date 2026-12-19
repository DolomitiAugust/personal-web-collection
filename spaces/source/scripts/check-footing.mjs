// Run from spaces/source: node scripts/check-footing.mjs
import assert from 'node:assert/strict';
import {footing} from '../src/footing.js';
import {wetRooms} from '../scenes/fourth-floor-milano/model/bath-plan.mjs';
import plan from '../scenes/walnut-house/model/plan.json' with {type:'json'};

function at(edition,x,z,surface) {
  assert.equal(footing(edition,(x-24)/48.775,(z-23.5)/48.775),surface,
    edition+' drawing point '+[x,z]);
}
for (const edition of 'ABCDE') {
  at(edition,590,290,edition==='A'?'stone':'wood');
  const mats=edition==='A' ? [[91,349],[496,104],[568,96],[1026,274],[1011,366]]
    : wetRooms.map(r=>r.mat);
  for (const [x,z] of mats) at(edition,x,z,'soft');
  for (const door of plan.doors.filter(d=>d.opening<=750)) {
    const [x,z]=door.center;
    assert.equal(footing(edition,x/1000,z/1000),'stone',edition+' sill '+door.id);
  }
  for (const [x,z] of [[1.4,7.2],[10.2,1.1],[11.7,1.1],[21.55,5.7],[21.4,7.1]]) {
    assert.equal(footing(edition,x,z),'stone',edition+' wet floor '+[x,z]);
  }
}

at('A',553,561,'soft'); // kitchen runner
at('A',993,621,'soft');
at('A',282,300,'soft');
at('B',308,315,'wood'); // bounds of the ellipse are not its corners
at('B',329,399,'soft');
at('B',972,575,'soft');
at('C',786,253,'stone'); // genkan and oak threshold
at('C',738.7,253,'wood');
at('C',820,611,'soft');
at('C',820,630,'wood'); // indoor engawa
at('C',970,670,'soft');
at('C',412,347,'wood'); // outside slanted edge of the flax rug
at('C',376,450,'soft');
at('D',680,622,'soft');
at('D',974,457,'soft');
at('E',680,622,'wood');
at('E',303,393,'soft');
at('E',965,567,'soft');

// Avoid extending the stone right across each wet room's bounding box.
for (const [x,z] of [[.3,7.6],[21.7,6.05],[21.7,6.3],[10.8,3.3]]) {
  assert.equal(footing('B',x,z),'wood','outside wet floor '+[x,z]);
}
console.log('Footing OK: five finishes, rugs and mats, wet-room edges and sills');
