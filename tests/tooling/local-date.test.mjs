import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const source=await readFile(new URL('../../packages/core/src/internal/utils/local-date.ts',import.meta.url),'utf8');
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {isLocalDate,addDateDays,shiftDateMonth,formatLocalDate,parseLocalDate,isoWeek,localeWeekStart}=await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('Gregorian 日期识别真实闰日、四位年和完整格式',()=>{
  for(const date of ['0001-01-01','2000-02-29','2024-02-29','9999-12-31']) assert.equal(isLocalDate(date),true);
  for(const date of ['0000-01-01','1900-02-29','2026-02-29','2026-11-31','26-11-17','2026-1-01',null,20261117]) assert.equal(isLocalDate(date),false);
});
test('日历加减天不受时区或 1900 年偏移影响',()=>{
  assert.equal(addDateDays('0001-01-01',1),'0001-01-02');assert.equal(addDateDays('0001-01-01',-1),null);
  assert.equal(addDateDays('2024-02-28',1),'2024-02-29');assert.equal(addDateDays('2024-02-29',1),'2024-03-01');
  assert.equal(addDateDays('2026-12-31',1),'2027-01-01');assert.equal(addDateDays('9999-12-31',1),null);
});
test('翻月保留日号并处理月末、闰年与两端边界',()=>{
  assert.equal(shiftDateMonth('2024-01-31',1),'2024-02-29');assert.equal(shiftDateMonth('2024-02-29',12),'2025-02-28');
  assert.equal(shiftDateMonth('2026-12-17',1),'2027-01-17');assert.equal(shiftDateMonth('0001-01-01',-1),null);assert.equal(shiftDateMonth('9999-12-31',1),null);
});
test('地区日期往返保留 Gregorian 值并拒绝非法草稿',()=>{
  for(const locale of ['zh-CN','en-US','en-GB','de-DE','ar-EG']) for(const date of ['2024-02-29','0001-01-01','9999-12-31']) assert.equal(parseLocalDate(formatLocalDate(date,locale),locale),date);
  assert.equal(parseLocalDate('2026-11-17','en-US'),'2026-11-17');assert.equal(parseLocalDate('29/02/2024','en-GB'),'2024-02-29');
  assert.equal(parseLocalDate('29/02/2026','en-GB'),undefined);assert.equal(parseLocalDate('2026-02-30','zh-CN'),undefined);assert.equal(parseLocalDate('   ','zh-CN'),null);
});
test('地区周首与 ISO 跨年周数一致',()=>{
  assert.equal(localeWeekStart('en-US'),0);assert.equal(localeWeekStart('en-GB'),1);
  assert.equal(isoWeek('2020-12-31'),53);assert.equal(isoWeek('2021-01-01'),53);assert.equal(isoWeek('2021-01-04'),1);
});
