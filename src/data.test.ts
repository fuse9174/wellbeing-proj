import { expect, test } from 'vitest'
import { hm, pct, sleep, sleepTotal } from './data'
test('hm pads minutes', () => expect(hm(432)).toBe('7:12'))
test('sleep total excludes awake', () => expect(hm(sleepTotal(sleep))).toBe('6:42'))
test('pct rounds', () => expect(pct(8412, 7930)).toBe(6))
