[![FINOS - Incubating](https://cdn.jsdelivr.net/gh/finos/contrib-toolbox@master/images/badge-incubating.svg)](https://community.finos.org/docs/governance/Software-Projects/stages/incubating)

# Fluxnova Modeler

[![CI](https://github.com/finos/fluxnova-modeler/actions/workflows/CI.yml/badge.svg)](https://github.com/finos/fluxnova-modeler/actions/workflows/CI.yml)

An integrated modeling solution for BPMN, DMN, and Forms based on [bpmn.io](http://bpmn.io).

![Fluxnova Modeler](resources/screenshot.png)

## Resources

* [Changelog](./CHANGELOG.md)
* [Report a Bug](https://github.com/finos/fluxnova-modeler/issues)

## Plugins

Fluxnova Modeler supports client-side plugins to extend and customise its functionality. See
the [Fluxnova Modeler Plugins](https://github.com/finos/fluxnova-modeler-plugins) repository for available plugins.

### Adding a Plugin for Local Development

> **Note:** This is for local development only. Plugins are contributed to
> the [Fluxnova Modeler Plugins](https://github.com/finos/fluxnova-modeler-plugins) repository, and release artifacts must
> be packaged as described in [Plugins in Release Builds](#plugins-in-release-builds).

Create a `modeler-plugins.local.json` file in the repository root that lists your plugin directories:

```json
[
  "./resources/plugins/my-plugin"
]
```

Each entry is a path (relative to the repo root) to a plugin directory containing an `index.js` descriptor and a
`package.json` with an `all` or `build` script that compiles the plugin into `dist/` (`all` is used if both exist).

This file is gitignored so a plugin cannot be added to the list accidentally. Release builds run from a clean checkout
without it, so they never build or bundle plugins from source.

### Running in Development Mode

Listed plugins are automatically built and loaded when you start the application in development mode:

```sh
npm run dev
```

### Local Production Build

When building locally, listed plugins are automatically built and bundled into the packaged application:

```sh
npm run build
```

The plugin `index.js` and `dist/` assets are copied into the application's `resources/plugins/` directory at pack time.

### Plugins in Release Builds

Release artifacts do not build plugins from source. Plugins are built standalone in
the [Fluxnova Modeler Plugins](https://github.com/finos/fluxnova-modeler-plugins) repository and their distributions are
copied into the release artifacts. Follow
the [Fluxnova Modeler Plugins README](https://github.com/finos/fluxnova-modeler-plugins/blob/main/README.md) for how to
build plugins for a release.

## Building the Application

Build the app in a Posix environment. On Windows that is Git Bash or WSL. Make sure you have installed all
the [necessary tools](https://github.com/nodejs/node-gyp#installation) to install and compile Node.js C++ addons.

```sh
# checkout a tag
git checkout main

# install dependencies
npm install

# build the application to ./dist
npm run build
```

### Development Setup

Spin up the application for development, all strings attached:

```sh
npm run dev
```

### Development Setup

Please checkout our [troubleshooting guide](./TROUBLESHOOTING.md) if you are experiencing issues when building from
source.

## Contributing

Please checkout our [contributing guidelines](./CONTRIBUTING.md) if you plan to file an issue or pull request.

## License

Copyright 2025 FINOS

MIT

Uses [bpmn-js](https://github.com/bpmn-io/bpmn-js), [dmn-js](https://github.com/bpmn-io/dmn-js), [cmmn-js](https://github.com/bpmn-io/cmmn-js),
and [form-js](https://github.com/bpmn-io/form-js) licensed under the [bpmn.io license](http://bpmn.io/license).

