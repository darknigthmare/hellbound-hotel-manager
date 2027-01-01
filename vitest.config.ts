import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default defineConfig(configEnv => mergeConfig(
  viteConfig(configEnv),
  defineConfig({
    test: {
      // Recovered test copies are historical evidence, not the current suite.
      exclude: [...configDefaults.exclude, 'docs/audit/2027-01-01/recovered/**'],
    },
  }),
))
