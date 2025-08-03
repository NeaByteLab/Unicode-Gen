import { defineConfig } from 'rollup'
import typescript from '@rollup/plugin-typescript'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import terser from '@rollup/plugin-terser'
import json from '@rollup/plugin-json'

export default defineConfig({
  input: 'src/index.browser.ts',
  output: [
    {
      file: 'dist/unicode-gen.esm.js',
      format: 'es',
      sourcemap: true
    },
    {
      file: 'dist/unicode-gen.umd.js',
      format: 'umd',
      name: 'UnicodeGen',
      sourcemap: true
    },
    {
      file: 'dist/unicode-gen.min.js',
      format: 'umd',
      name: 'UnicodeGen',
      plugins: [terser()],
      sourcemap: true
    }
  ],
  plugins: [
    json(),
    nodeResolve({
      browser: true
    }),
    commonjs(),
    typescript({
      tsconfig: './tsconfig.json',
      declaration: true,
      declarationDir: './dist'
    })
  ],
  external: ['fs', 'path', 'fs/promises'],
  onwarn(warning, warn) {
    // Ignore warnings about Node.js built-ins
    if (warning.code === 'MISSING_NODE_BUILTINS') return
    warn(warning)
  }
})
