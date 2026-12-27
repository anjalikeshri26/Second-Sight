import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../src/lib/commands.ts';

const cases: [string, string | null][] = [
  ['describe', 'describe'], ['where am I', 'describe'], ['what am I looking at', 'describe'],
  ['read this', 'read'], ['read the signs', 'read'], ['I want bread', null],
  ['count my money', 'currency'], ['check these notes', 'currency'],
  ['is there a chair?', 'ask'], ['switch camera', 'flip'], ['stop', 'stop'],
  ['देखो', 'describe'], ['पढ़ो', 'read'], ['पैसे', 'currency'],
];

for (const [said, expected] of cases) {
  test(said, () => assert.equal(parseCommand(said)?.type ?? null, expected));
}

test('obstacles off', () => assert.deepEqual(parseCommand('obstacles off'), { type: 'obstacles', on: false }));
