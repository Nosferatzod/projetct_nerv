import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

/**
 * ESLint flat config.
 *
 * O foco aqui é pegar a classe de erro que derrubou o Sidebar do projeto
 * original: variáveis usadas sem nunca terem sido declaradas. O build do
 * Vite não reclama disso — ele só quebra em tempo de execução, quando o
 * usuário abre a tela.
 */
export default [
  { ignores: ['dist/**', 'node_modules/**', 'public/**'] },

  js.configs.recommended,

  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2021,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: { version: 'detect' },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,

      // Sem estas duas, o ESLint não conta o uso de um identificador dentro
      // do JSX e acusa como "não usado" todo componente renderizado —
      // inclusive os que vêm de destructuring, como `icone: Icone`.
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',

      // Erros reais de JSX que o build não pega.
      'react/jsx-key': ['error', { checkFragmentShorthand: true }],
      'react/no-unescaped-entities': 'error',

      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

      'no-unused-vars': ['error', { varsIgnorePattern: '^_' }],

      // `catch {}` vazio é intencional em vários pontos (localStorage
      // bloqueado, autoplay negado) e está comentado onde aparece.
      'no-empty': ['error', { allowEmptyCatch: true }],

      'no-console': ['warn', { allow: ['warn', 'error', 'debug'] }],
      eqeqeq: ['error', 'smart'],
      'prefer-const': 'error',
    },
  },
];
