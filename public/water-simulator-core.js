import * as H from './hydraulics-core.js';
import * as R from './hydrology-core.js';
import * as W from './groundwater-core.js';
import {modules,cleanValues} from './simulator-modules.js';
const calculators={section:H.computeSection,energy:H.computeEnergy,transition:H.computeTransition,momentum:H.computeMomentum,manning:H.computeManning,gvf:H.computeGVF,jump:H.computeJump,roughness:W.computeRoughness,rainfall:R.computeRainfall,frequency:R.computeFrequency,losses:R.computeLosses,budget:R.computeBudget,evaporation:R.computeEvaporation,darcy:W.computeDarcy,storage:W.computeStorage,well:W.computeWell,wellfield:W.computeWellfield,similarity:W.computeSimilarity,dimensions:W.computeDimensions};
export function calculate(id,values){if(!calculators[id])throw Error('المحاكي غير معروف.');const result=calculators[id](values);if(result.rows.some(r=>r.value!==null&&!Number.isFinite(r.value)))throw Error('تجاوزت النتيجة المجال العددي؛ راجع الوحدات وحجم المدخلات.');return result;}
export const storageKey='fahm-water-simulator-v1';
export function sanitizeState(raw){const values={},snapshots={};for(const m of modules){if(raw?.values?.[m.id])values[m.id]=cleanValues(m.id,raw.values[m.id]);const snap=raw?.snapshots?.[m.id];if(snap?.values)snapshots[m.id]={values:cleanValues(m.id,snap.values),at:typeof snap.at==='string'?snap.at.slice(0,40):''};}return {module:modules.some(m=>m.id===raw?.module)?raw.module:'section',values,snapshots};}
export function readSimulatorState(){try{return sanitizeState(JSON.parse(localStorage.getItem(accountStorageKey(storageKey))||'{}'));}catch{return sanitizeState({});}}
export function writeSimulatorState(state){try{localStorage.setItem(accountStorageKey(storageKey),JSON.stringify(sanitizeState(state)));return true;}catch{return false;}}
export function importSimulatorState(state){if(state&&typeof state==='object')return writeSimulatorState(state);}
import {accountStorageKey} from './account-storage.js';
