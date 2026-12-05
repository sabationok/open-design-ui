import { cpSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'atoms/index': 'src/atoms/index.ts',
    'molecules/index': 'src/molecules/index.ts',
    'data-table/index': 'src/data-table/index.ts',
    'patterns/index': 'src/patterns/index.ts',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  // Shared chunks: a context (router, dialogs) must be one instance across entry points, e.g. `RouterAdapterProvider`
  // from `.` and `SidebarNavLink` from `/molecules`.
  splitting: true,
  onSuccess: async () => {
    const from = 'src/styles/theme.css';
    const to = 'dist/styles/theme.css';
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
  },
});
