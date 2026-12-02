import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'atoms/index': 'src/atoms/index.ts',
    'molecules/index': 'src/molecules/index.ts',
    'data-table/index': 'src/data-table/index.ts',
    'react-router/index': 'src/adapters/react-router.tsx',
    'next/index': 'src/adapters/next.tsx',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  // Shared chunks: the router context (and every other context) must be one instance across entry points.
  splitting: true,
  onSuccess: async () => {
    const from = 'src/styles/theme.css';
    const to = 'dist/styles/theme.css';
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
    // esbuild drops module directives when bundling; the Next adapter entry must stay a client module.
    const next = 'dist/next/index.js';
    const code = readFileSync(next, 'utf8');
    if (!/^['"]use client['"]/.test(code)) writeFileSync(next, `'use client';\n${code}`);
  },
});
