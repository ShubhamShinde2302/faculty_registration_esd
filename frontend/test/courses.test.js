import { test } from 'node:test';
import assert from 'node:assert/strict';
import { overlaps } from '../src/utils/courses.js';
const course = (meetings, year=2026, term='Autumn') => ({year,term,meetings:meetings.map(([day,time])=>({day,time}))});
const a=course([['Mon','09:00-10:00'],['Wed','11:00-12:00']]);
test('checks secondary meetings',()=>assert.equal(overlaps(a,course([['Tue','09:00-10:00'],['Wed','11:00-12:00']])),true));
test('detects partial overlaps',()=>assert.equal(overlaps(a,course([['Mon','09:30-10:30']])),true));
test('allows adjacent meetings',()=>assert.equal(overlaps(a,course([['Mon','10:00-11:00']])),false));
test('allows distinct days and academic periods',()=>{
 assert.equal(overlaps(a,course([['Tue','09:00-10:00']])),false);
 assert.equal(overlaps(a,course([['Mon','09:00-10:00']],2027,'Spring')),false);
});
