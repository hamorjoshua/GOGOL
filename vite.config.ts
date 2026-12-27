import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'
export default defineConfig({
  base: './',
  plugins: [
    frame({
      name: 'Dead Souls',
      shortName: 'Dead Souls',
      cachePrefix: 'dead-souls',
      theme: '#132e31',
      background: '#132e31',
      bar: '#132e31',
    }),
  ],
})
