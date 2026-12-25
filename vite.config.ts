import { defineConfig } from 'vite';

// Builds a single script that a blog post can include with <script type="module">.
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'pi-components',
    },
  },
});
