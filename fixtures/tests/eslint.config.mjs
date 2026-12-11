import tseslint from 'typescript-eslint';
import { zibenTests } from '../../eslint-tests.mjs';

export default [
    { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
    ...zibenTests({
        legacyMocks: {
            'src/legacy-at-ceiling.test.ts': 2,
            'src/legacy-over-ceiling.test.ts': 2,
            'src/legacy-below-ceiling.test.ts': 2,
            'src/legacy-without-mock.test.ts': 1,
        },
    }),
];
