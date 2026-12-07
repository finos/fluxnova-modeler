#!/usr/bin/env node

/**
 * Builds all plugins listed in the gitignored modeler-plugins.local.json.
 *
 * Each plugin directory must have a `package.json` with an `all` or `build`
 * script that compiles the plugin (e.g. runs webpack). `all` is preferred.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BUILD_SCRIPTS = [ 'all', 'build' ];

const getModelerPlugins = require('./get-modeler-plugins');

const plugins = getModelerPlugins();

if (!plugins.length) {
  process.exit(0);
}

// On Windows npm is npm.cmd, which Node only spawns via a shell
const isWindows = process.platform === 'win32';
const npm = isWindows ? 'npm.cmd' : 'npm';

for (const absPath of plugins) {
  const opts = { cwd: absPath, stdio: 'inherit', shell: isWindows };

  const script = getBuildScript(absPath);

  console.log(`Building plugin at ${absPath} (npm run ${script})`);

  run(npm, [ 'install' ], opts);
  run(npm, [ 'run', script ], opts);
}

function getBuildScript(pluginPath) {
  const pkgPath = path.join(pluginPath, 'package.json');

  if (!fs.existsSync(pkgPath)) {
    console.error(`Cannot build plugin at ${pluginPath}: package.json not found`);
    process.exit(1);
  }

  const { scripts = {} } = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

  const script = BUILD_SCRIPTS.find(name => scripts[name]);

  if (!script) {
    console.error(
      `Cannot build plugin at ${pluginPath}: package.json needs one of these scripts: ${BUILD_SCRIPTS.join(', ')}`
    );
    process.exit(1);
  }

  return script;
}

function run(cmd, args, opts) {
  const result = spawnSync(cmd, args, opts);

  if (result.error) {
    console.error(`Failed to run ${cmd} ${args.join(' ')}:`, result.error.message);
  }

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}
