import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const output=await build({entryPoints:[new URL('../../packages/core/src/internal/utils/format-number.ts',import.meta.url).pathname],bundle:true,write:false,format:'esm',platform:'node',target:'es2022'});
const {numericPresentation:format}=await import(`data:text/javascript;base64,${Buffer.from(output.outputFiles[0].contents).toString('base64')}`);
const en={locale:'en-US'};
test('精确小数与独立预期的舍入进位，不经安全整数边界',()=>{
  const value='9007199254740993.995';assert.equal(format(value,{...en,fractionDigits:2}).text,'9,007,199,254,740,994.00');assert.equal(value,'9007199254740993.995');
  assert.equal(format('-1.005',{...en,fractionDigits:2}).text,'-1.01');assert.equal(format('-0.004',{...en,fractionDigits:2}).text,'0.00');
});
test('地区分组、小数符号及非拉丁数字均有明确预期',()=>{
  assert.equal(format('1234567.500',{locale:'de-DE'}).text,'1.234.567,500');assert.equal(format('1234567.50',{locale:'en-IN'}).text,'12,34,567.50');
  assert.equal(format('12.05',{locale:'ar-EG'}).text,'١٢٫٠٥');assert.equal(format('-0.25',{locale:'en-US',currencyFormat:{currency:'USD'},fractionDigits:2}).text,'-$0.25');
});
test('超浮点范围整数及超Intl小数上限仍保留完整值',()=>{
  const large='9'.repeat(400),small='0.'+'0'.repeat(120)+'1';assert.equal(format(large,{...en,grouping:false}).text,large);assert.equal(format(small,en).text,small);
});
test('零、缺失、非法草稿与不安全数值不能混同',()=>{
  assert.equal(format(0,en).text,'0');assert.equal(format(null,en).kind,'empty');
  for(const value of [NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'1e3','',undefined,'9'.repeat(1001)])assert.equal(format(value,en).kind,'invalid');
  assert.equal(format(1e-7,en).text,'0.0000001');
});
test('摘要保留完整原值，小值不被缩成零',()=>{
  const result=format('1200500.25',{...en,notation:'compact'});assert.equal(result.text,'1.2M');assert.equal(result.fullText,'1,200,500.25');assert.equal(format('0.0000001',{...en,notation:'compact'}).text,'0.0000001');assert.equal(format('999.999',{...en,notation:'compact'}).text,'999.999');assert.equal(format('1200.25',{locale:'zh-CN',notation:'compact'}).text,'1,200.25');
});
test('compact 小数保留到最终精度，不在缩写前舍入整数',()=>{
  const compact={...en,notation:'compact',fractionDigits:2};
  assert.equal(format('1234.5',compact).text,'1.23K');
  assert.equal(format('-1234.5',compact).text,'-1.23K');
  assert.equal(format('1234.999999999999999999',compact).text,'1.23K');
  assert.equal(format('1235.000000000000000001',compact).text,'1.24K');
  assert.equal(format('999994.5',compact).text,'999.99K');
  assert.equal(format('999995.5',compact).text,'1.00M');
  assert.equal(format('123449.5',{locale:'zh-CN',notation:'compact',fractionDigits:2}).text,'12.34万');
  const huge='9'.repeat(400)+'.25';
  assert.equal(format(huge,{...compact,grouping:false}).text,huge);
});
test('配置错误明确拒绝，数字系统不依赖进程默认地区',()=>{
  assert.throws(()=>format('1',{locale:''}));assert.throws(()=>format('1',{...en,fractionDigits:21}));assert.throws(()=>format('1',{...en,currencyFormat:{currency:'BAD!'}}));assert.equal(format('0.25',{...en,signDisplay:'always'}).text,'+0.25');
});
