// Preset des tests : chaque cas mauvais doit lever ziben-tests/no-mock-in-tests
// avec le message attendu, chaque cas bon doit passer sans erreur.
import { ESLint } from 'eslint';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../fixtures/tests/', import.meta.url));
const RULE = 'ziben-tests/no-mock-in-tests';
const cases = [
    ['src/new-with-mock.test.ts', 1, 'vi.mock interdit dans un test'],
    ['src/new-with-jest-mock.spec.ts', 1, 'jest.doMock interdit dans un test'],
    ['src/legacy-over-ceiling.test.ts', 1, 'vi.mock interdit dans un test'],
    ['src/legacy-below-ceiling.test.ts', 1, 'abaisser son plafond de 2 a 1'],
    ['src/legacy-without-mock.test.ts', 1, 'le retirer de legacyMocks'],
];
const goods = ['src/pure.test.ts', 'src/not-a-test.ts', 'src/legacy-at-ceiling.test.ts'];

const eslint = new ESLint({ cwd });
const lint = async (file) => (await eslint.lintFiles([file]))[0].messages;
let failed = 0;
const report = (ok, text) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
    if (!ok) failed++;
};

for (const [file, expected, text] of cases) {
    const msgs = (await lint(file)).filter((m) => m.ruleId === RULE);
    report(msgs.length === expected && msgs.every((m) => m.message.includes(text)), `${file} : ${expected} erreur(s) « ${text} »`);
}
for (const file of goods) {
    const msgs = await lint(file);
    report(msgs.length === 0, `${file} passe${msgs.length ? ` : ${msgs.map((m) => `${m.ruleId} ${m.message}`).join(', ')}` : ''}`);
}
process.exit(failed ? 1 : 0);
