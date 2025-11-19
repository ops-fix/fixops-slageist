/**
 * auto-fix-config.js
 * ESLint 自動修復配置 / ESLint Auto-fix Configuration
 *
 * 此配置專門用於自動修復工具，包含可自動修復的規則
 * This configuration is specifically for auto-fix tools, containing auto-fixable rules
 */

module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    // 注意：如果需要更好的導入排序，可以安裝 eslint-plugin-import：
    // npm install --save-dev eslint-plugin-import eslint-import-resolver-typescript
    // 然後取消註釋以下兩行：
    // 'plugin:import/recommended',
    // 'plugin:import/typescript',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: [
    '@typescript-eslint',
    'react',
    'react-hooks',
    // 'import', // 取消註釋如果已安裝 eslint-plugin-import
  ],
  settings: {
    react: {
      version: 'detect',
    },
    'import/resolver': {
      typescript: true,
      node: true,
    },
  },
  rules: {
    // ========================================
    // 代碼質量規則 (可自動修復)
    // ========================================

    // Comment 6 fix: 配置 sort-imports 以實際對導入聲明進行排序
    // 設置 ignoreDeclarationSort: false 來啟用導入聲明排序
    'sort-imports': [
      'error',
      {
        ignoreCase: false,
        ignoreDeclarationSort: false, // 啟用導入聲明排序
        ignoreMemberSort: false,
        memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
        allowSeparatedGroups: true,
      },
    ],

    // 如果安裝了 eslint-plugin-import，可以取消註釋以下規則以獲得更好的導入管理：
    /*
    'import/order': ['error', {
      'groups': [
        'builtin',   // Node.js 內建模塊
        'external',  // npm 包
        'internal',  // 內部別名路徑
        'parent',    // 父目錄導入
        'sibling',   // 同級目錄導入
        'index',     // 索引文件導入
        'object',    // object 導入
        'type',      // 類型導入
      ],
      'pathGroups': [
        {
          pattern: 'react',
          group: 'external',
          position: 'before',
        },
        {
          pattern: '@/**',
          group: 'internal',
          position: 'after',
        },
      ],
      'pathGroupsExcludedImportTypes': ['react'],
      'newlines-between': 'always',
      'alphabetize': {
        order: 'asc',
        caseInsensitive: true,
      },
    }],
    'import/first': 'error',
    'import/newline-after-import': 'error',
    'import/no-duplicates': 'error',
    */

    // ========================================
    // 格式化規則 (可自動修復)
    // ========================================

    // 分號使用
    semi: ['error', 'always'],

    // 引號使用
    quotes: ['error', 'single', { avoidEscape: true }],

    // 縮進
    indent: ['error', 2, { SwitchCase: 1 }],

    // 逗號樣式
    'comma-dangle': ['error', 'always-multiline'],

    // 箭頭函數空格
    'arrow-spacing': ['error', { before: true, after: true }],

    // 關鍵字空格
    'keyword-spacing': ['error', { before: true, after: true }],

    // 對象大括號空格
    'object-curly-spacing': ['error', 'always'],

    // 數組大括號空格
    'array-bracket-spacing': ['error', 'never'],

    // 不允許多餘的空格
    'no-multi-spaces': 'error',

    // 行尾空格
    'no-trailing-spaces': 'error',

    // 文件末尾換行
    'eol-last': ['error', 'always'],

    // ========================================
    // 代碼錯誤修復規則
    // ========================================

    // 未使用的變量
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      },
    ],

    // 禁止使用 var
    'no-var': 'error',

    // 優先使用 const
    'prefer-const': 'error',

    // 優先使用模板字符串
    'prefer-template': 'error',

    // 優先使用箭頭函數回調
    'prefer-arrow-callback': 'error',

    // 移除 debugger
    'no-debugger': 'error',

    // Console 語句 (警告級別，需要手動處理)
    'no-console': ['warn', { allow: ['warn', 'error'] }],

    // ========================================
    // React 特定規則
    // ========================================

    // React 不需要在 JSX 作用域中
    'react/react-in-jsx-scope': 'off',

    // 禁止使用 PropTypes (使用 TypeScript)
    'react/prop-types': 'off',

    // JSX 文件擴展名
    'react/jsx-filename-extension': [
      'error',
      {
        extensions: ['.jsx', '.tsx'],
      },
    ],

    // 自閉合標籤
    'react/self-closing-comp': 'error',

    // JSX 大括號空格
    'react/jsx-curly-spacing': ['error', { when: 'never' }],

    // JSX 等號空格
    'react/jsx-equals-spacing': ['error', 'never'],

    // ========================================
    // TypeScript 特定規則
    // ========================================

    // 允許使用 any (警告級別)
    '@typescript-eslint/no-explicit-any': 'warn',

    // 不要求顯式返回類型
    '@typescript-eslint/explicit-module-boundary-types': 'off',

    // 優先使用 TypeScript 的 import type
    '@typescript-eslint/consistent-type-imports': [
      'error',
      {
        prefer: 'type-imports',
      },
    ],

    // ========================================
    // 測試文件特定規則
    // ========================================

    // 禁止 .only() 在測試中
    'no-restricted-syntax': [
      'error',
      {
        selector:
          'CallExpression[callee.object.name=/^(describe|it|test)$/][callee.property.name="only"]',
        message: '不允許使用 .only() 在測試中 / .only() is not allowed in tests',
      },
    ],
  },

  // ========================================
  // 特定文件覆蓋規則
  // ========================================
  overrides: [
    {
      // 測試文件
      files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
      env: {
        jest: true,
      },
      rules: {
        // 測試文件中允許使用 console
        'no-console': 'off',
        // 測試文件中允許使用 any
        '@typescript-eslint/no-explicit-any': 'off',
      },
    },
    {
      // 配置文件
      files: ['*.config.js', '*.config.ts', '*.config.mjs'],
      rules: {
        // 配置文件允許使用 require
        '@typescript-eslint/no-var-requires': 'off',
        // 配置文件允許使用 console
        'no-console': 'off',
      },
    },
    {
      // JavaScript 文件
      files: ['**/*.js', '**/*.jsx'],
      rules: {
        // JavaScript 文件不需要 TypeScript 規則
        '@typescript-eslint/no-var-requires': 'off',
      },
    },
  ],
};
