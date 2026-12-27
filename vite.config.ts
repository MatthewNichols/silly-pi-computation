import { defineConfig } from 'vite';

export default defineConfig(({ mode }) =>
  mode === 'site'
    ? // The demo page, for static hosting.
      { build: { outDir: 'dist-site' } }
    : // A single script that a blog post can include with <script type="module">.
      { build: { lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'pi-components' } } },
);
