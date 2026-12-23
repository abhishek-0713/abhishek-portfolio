import { describe, expect, it } from 'vitest';
import { answer, validate } from './promptLab.js';
import { skillGroups } from '../data/skills.js';

const passes = rules => validate(answer(rules)).map(c => c.ok);

describe('prompt lab', () => {
  it('passes every check when all rules are on', () => {
    expect(passes({ schema: true, precision: true, nulls: true })).toEqual([true, true, true]);
  });
  it('fails only the check that belongs to a missing rule', () => {
    expect(passes({ schema: false, precision: true, nulls: true })).toEqual([false, true, true]);
    expect(passes({ schema: true, precision: false, nulls: true })).toEqual([true, false, true]);
    expect(passes({ schema: true, precision: true, nulls: false })).toEqual([true, true, false]);
  });
  it('rounds carbon to zero, as the message says', () => {
    expect(answer({ schema: true }).C).toBe(0);
  });
});

it('keeps the skills within the 64 floors the 3D towers can hold', () => {
  expect(skillGroups.flatMap(g => g.items).length).toBeLessThanOrEqual(64);
});
