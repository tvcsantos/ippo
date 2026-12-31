// Versu configuration - https://versuhq.github.io/guide/config/configuration-file
import type { VersuConfig } from '@versu/core';

export default {
  // Loaded explicitly instead of scanning node_modules
  plugins: ['@versu/plugin-node'],

  // Commit types keep Versu's defaults: feat bumps minor, all others patch.
  versioning: {
    // While Ippo is 0.x, a breaking change bumps minor (0.1.0 -> 0.2.0).
    // Remove this block when the next breaking change should be 1.0.0.
    breakingChange: { stable: 'minor', prerelease: 'preminor' },
  },
} satisfies VersuConfig;
