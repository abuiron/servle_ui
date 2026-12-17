import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Build info baked into the bundle, so a deployed site can tell you exactly which build it is.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));
// "-dirty" = built from uncommitted changes, so the deployed code doesn't match any commit.
const gitCommit = (() => {
  try {
    return execSync('git describe --always --dirty --abbrev=7', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'unknown';
  }
})();
const buildTime = new Date().toISOString();

// Emits dist/version.json — `curl https://<cloudfront>/version.json` shows which build is live.
function versionFile(): Plugin {
  return {
    name: 'version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version, commit: gitCommit, builtAt: buildTime }, null, 2) + '\n',
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), versionFile()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __GIT_COMMIT__: JSON.stringify(gitCommit),
    __BUILD_TIME__: JSON.stringify(buildTime),
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
