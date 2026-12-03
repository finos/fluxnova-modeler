/**
 * Returns the plugin directories to build and bundle, read from the
 * gitignored `modeler-plugins.local.json` at the repository root.
 *
 * LOCAL DEVELOPMENT ONLY. The file is gitignored so a plugin cannot be added
 * to the list accidentally; do not commit it. Release builds run from a clean
 * checkout, where the file does not exist, so no plugins are built or bundled.
 * Release artifacts take plugin distributions built standalone in
 * https://github.com/finos/fluxnova-modeler-plugins instead.
 *
 * Expected format:
 *
 *   [ "./resources/plugins/my-plugin" ]
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

const CONFIG_FILE = 'modeler-plugins.local.json';

function getModelerPlugins() {
  const configPath = path.join(ROOT_DIR, CONFIG_FILE);

  if (!fs.existsSync(configPath)) {
    return [];
  }

  let plugins;

  try {
    plugins = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    throw new Error(`Failed to parse ${CONFIG_FILE}: ${error.message}`);
  }

  if (!Array.isArray(plugins) || !plugins.every(p => typeof p === 'string')) {
    throw new Error(`${CONFIG_FILE} must contain an array of plugin directory paths`);
  }

  return plugins.map(pluginPath => path.resolve(ROOT_DIR, pluginPath));
}

module.exports = getModelerPlugins;
