import assert from 'node:assert/strict';
import {installCatalog,setLanguage,getLanguage,t} from '../public/i18n.js';
const source={label:'مكتبتي',number:31};
installCatalog({'مكتبتي':'My library','العمق':'Depth','أنهيت ⟦0⟧ من ⟦1⟧ صفحة':'Completed ⟦0⟧ of ⟦1⟧ pages','عرض (⟦0⟧)':'View (⟦0⟧)','المعادلة $Q=AV$':'Equation $Q=AV$'});
setLanguage('en');assert.equal(getLanguage(),'en');assert.equal(t(source.label),'My library');assert.equal(t('أنهيت ٣ من ٣١ صفحة'),'Completed 3 of 31 pages');assert.equal(t('عرض (٧)'),'View (7)');assert.equal(t('العمق: ۲٫۵ m'),'Depth: 2.5 m');assert.equal(t('المعادلة $Q=AV$'),'Equation $Q=AV$');assert.equal(t('original.pdf'),'original.pdf');assert.equal(source.label,'مكتبتي');assert.equal(source.number,31);
setLanguage('ar');assert.equal(t('مكتبتي'),'مكتبتي');assert.equal(t('أنهيت ٣ من ٣١ صفحة'),'أنهيت ٣ من ٣١ صفحة');
setLanguage('en');installCatalog({'مكتبتي':'Library'});assert.equal(t('مكتبتي'),'Library','catalogue updates must invalidate cached translations');
console.log('I18n: reversible Arabic/English, parameter interpolation, escaped patterns, Arabic/Persian digits, technical formulas, unchanged source records and cache invalidation passed.');
