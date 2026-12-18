import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {renderComparison} from '../../fourth-floor-wabi/model/compare.mjs';

const ids=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
const records=ids.map(id=>({id,...JSON.parse(readFileSync(new URL('../../'+id+'/scene.json',import.meta.url),'utf8'))}));
const web=process.argv[2]==='--web';
writeFileSync(resolve(web?'compare.html':process.argv[2]||'E-Compare.html'),renderComparison(web,records));
