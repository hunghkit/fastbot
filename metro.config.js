const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    alias: {
      // Use rn-nodeify polyfills
      crypto: 'react-native-crypto',
      stream: 'stream-browserify',
      buffer: 'buffer',
      process: 'process',
      // Additional modules that ccxt might need
      'node:http': 'stream-http',
      'node:https': 'https-browserify',
      'node:url': 'url',
      'node:querystring': 'querystring-es3',
      'node:util': 'util',
      'node:events': 'events',
      'node:fs': 'react-native-level-fs',
      'node:path': 'path-browserify',
      'node:os': 'react-native-os',
      'node:net': 'react-native-tcp',
      'node:tls': 'node-libs-react-native/mock/empty',
      'node:child_process': 'node-libs-react-native/mock/empty',
      'node:dgram': 'react-native-udp',
      'node:zlib': 'browserify-zlib',
      // Protobuf aliases for ccxt
      'protobufjs/minimal': 'protobufjs/minimal',
      protobufjs: 'protobufjs',
      // Additional aliases for ccxt
      http: 'stream-http',
      https: 'https-browserify',
      url: 'url',
      querystring: 'querystring-es3',
      util: 'util',
      events: 'events',
      fs: 'react-native-level-fs',
      path: 'path-browserify',
      os: 'react-native-os',
      net: 'react-native-tcp',
      tls: 'node-libs-react-native/mock/empty',
      child_process: 'node-libs-react-native/mock/empty',
      dgram: 'react-native-udp',
      zlib: 'browserify-zlib',
      console: 'console-browserify',
      constants: 'constants-browserify',
      dns: 'dns.js',
      domain: 'domain-browser',
      timers: 'timers-browserify',
      tty: 'tty-browserify',
      vm: 'vm-browserify',
    },
    unstable_enablePackageExports: true,
    resolverMainFields: ['react-native', 'browser', 'main'],
    // Custom resolver to handle dynamic imports
    resolveRequest: (context, moduleName, platform) => {
      // Handle node: prefixed modules
      if (moduleName.startsWith('node:')) {
        const moduleNameWithoutPrefix = moduleName.substring(5);
        const alias = config.resolver.alias[moduleNameWithoutPrefix];
        if (alias) {
          return context.resolveRequest(context, alias, platform);
        }
      }
      // Default resolution
      return context.resolveRequest(context, moduleName, platform);
    },
    extraNodeModules: require('node-libs-react-native'),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
