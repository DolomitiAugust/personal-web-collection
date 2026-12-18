import {songReader} from './model-reader.js';
import {startHouse} from '../../fourth-floor-wabi/src/house.js';
import layout from '../model/layout.json';
import design from '../scene.json';
startHouse(design,layout,'song',songReader);
