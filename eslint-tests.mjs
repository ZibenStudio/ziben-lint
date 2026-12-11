// Refuse les mocks de module dans les tests (vi.mock, vi.doMock, jest.mock,
// jest.doMock). Les fichiers qui en ont deja gardent un plafond par fichier :
// la liste ne peut que retrecir, le lint exige d'abaisser le plafond des
// qu'un mock disparait. Regle reprise de t3code (t3code/no-mock-soup-in-tests).
//
//   import { zibenTests } from '@ziben/lint-config/eslint-tests';
//   export default [...base, ...zibenTests({ legacyMocks: { 'src/a.test.ts': 2 } })];

const TEST_FILES = ['**/*.{test,spec}.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'];
const MOCK_CALLS = { vi: new Set(['mock', 'doMock']), jest: new Set(['mock', 'doMock']) };
const RULE = 'ziben-tests/no-mock-in-tests';

const mockName = (callee) => {
    if (callee.type !== 'MemberExpression' || callee.computed) return null;
    const { object, property } = callee;
    if (object.type !== 'Identifier' || property.type !== 'Identifier') return null;
    return MOCK_CALLS[object.name]?.has(property.name) ? `${object.name}.${property.name}` : null;
};

const noMockInTests = {
    meta: {
        type: 'problem',
        docs: { description: 'Refuse vi.mock, vi.doMock, jest.mock et jest.doMock dans les tests, avec un plafond par fichier existant.' },
        schema: [
            {
                type: 'object',
                properties: { maxOccurrences: { type: 'integer', minimum: 0 } },
                additionalProperties: false,
            },
        ],
    },
    create(context) {
        const allowed = context.options[0]?.maxOccurrences ?? 0;
        let count = 0;
        return {
            CallExpression(node) {
                const name = mockName(node.callee);
                if (!name) return;
                count++;
                if (count <= allowed) return;
                context.report({
                    node: node.callee,
                    message:
                        `${name} interdit dans un test (regle politique-tests : un mock seulement au niveau lent ou externe). ` +
                        "Tester la logique pure sans mock, injecter la dependance externe en parametre, ou passer par un test de bout en bout. " +
                        'Un fichier existant garde son plafond dans legacyMocks, jamais releve.',
                });
            },
            'Program:exit'(node) {
                if (count >= allowed) return;
                context.report({
                    node,
                    message: count
                        ? `Ce fichier n'a plus que ${count} mock(s) : abaisser son plafond de ${allowed} a ${count} dans legacyMocks.`
                        : `Ce fichier n'a plus de mock : le retirer de legacyMocks.`,
                });
            },
        };
    },
};

const plugin = { rules: { 'no-mock-in-tests': noMockInTests } };

/**
 * @param {object} [options]
 * @param {Record<string, number>} [options.legacyMocks] chemin du test (relatif a la config) vers son nombre de mocks actuel
 * @param {string[]} [options.files] motifs des fichiers de test
 */
export function zibenTests({ legacyMocks = {}, files = TEST_FILES } = {}) {
    return [
        { files, plugins: { 'ziben-tests': plugin }, rules: { [RULE]: 'error' } },
        ...Object.entries(legacyMocks).map(([path, maxOccurrences]) => ({
            files: [path],
            rules: { [RULE]: ['error', { maxOccurrences }] },
        })),
    ];
}

export default zibenTests;
