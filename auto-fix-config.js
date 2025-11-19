// auto-fix-config.js
// 智能修復配置 - Smart Auto-fix Configuration
// 用於配置 ESLint/Prettier 自動修復規則
// Configure ESLint/Prettier auto-fix rules

module.exports = {
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },
  plugins: [
    '@typescript-eslint',
    'react',
    'react-hooks'
  ],
  rules: {
    // 可自動修復的規則 - Auto-fixable rules
    'indent': ['error', 2, { 'SwitchCase': 1 }],
    'quotes': ['error', 'single', { 'allowTemplateLiterals': true, 'avoidEscape': true }],
    'semi': ['error', 'always'],
    'comma-dangle': ['error', 'always-multiline'],
    'no-trailing-spaces': 'error',
    'eol-last': ['error', 'always'],
    'no-multiple-empty-lines': ['error', { 'max': 2, 'maxEOF': 0 }],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'never'],
    'comma-spacing': ['error', { 'before': false, 'after': true }],
    'key-spacing': ['error', { 'beforeColon': false, 'afterColon': true }],
    'arrow-spacing': ['error', { 'before': true, 'after': true }],
    
    // TypeScript 特定規則 - TypeScript specific rules
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': ['error', { 
      'argsIgnorePattern': '^_',
      'varsIgnorePattern': '^_'
    }],
    '@typescript-eslint/consistent-type-imports': ['error', { 
      'prefer': 'type-imports',
      'fixStyle': 'inline-type-imports'
    }],
    '@typescript-eslint/no-empty-interface': ['error', {
      'allowSingleExtends': true
    }],
    
    // React 特定規則 - React specific rules
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react/jsx-uses-react': 'error',
    'react/jsx-uses-vars': 'error',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    
    // 可自動修復的 import 排序 - Auto-fixable import sorting
    'sort-imports': ['error', {
      'ignoreCase': false,
      'ignoreDeclarationSort': true,
      'ignoreMemberSort': false,
      'memberSyntaxSortOrder': ['none', 'all', 'multiple', 'single']
    }],
    
    // 通用最佳實踐 - General best practices
    'no-var': 'error',
    'prefer-const': 'error',
    'prefer-arrow-callback': 'error',
    'prefer-template': 'error',
    'no-console': 'warn',
    'no-debugger': 'error'
  },
  
  // 自動修復設定 - Auto-fix settings
  settings: {
    'react': {
      'version': 'detect'
    }
    // Note: import/resolver requires eslint-plugin-import and eslint-import-resolver-typescript
    // Uncomment below if these plugins are installed:
    // 'import/resolver': {
    //   'typescript': {}
    // }
  },
  
  // 忽略模式 - Ignore patterns
  ignorePatterns: [
    'node_modules/**',
    'dist/**',
    'build/**',
    'coverage/**',
    '*.config.js',
    '*.config.ts',
    '*.config.mjs',
    '.next/**',
    '.cache/**'
  ],
  
  // 環境配置 - Environment configuration
  env: {
    browser: true,
    node: true,
    es2021: true,
    jest: true
  }
};
