const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
// const config = {
//   resolver: {
//     alias: {
//       // Direct ccxt alias to the CommonJS build
//       ccxt: 'ccxt/js/ccxt.js',
//       // Use node-libs-react-native for all Node.js modules
//       crypto: 'react-native-crypto',
//       stream: 'readable-stream',
//       buffer: '@craftzdog/react-native-buffer',
//       events: 'events',
//       util: 'util',
//       string_decoder: 'string_decoder',
//       inherits: 'inherits',
//       'safe-buffer': 'safe-buffer',
//       // Additional polyfills
//       fs: 'node-libs-react-native/mock/empty',
//       path: 'node-libs-react-native/mock/empty',
//       os: 'node-libs-react-native/mock/empty',
//       net: 'node-libs-react-native/mock/empty',
//       tls: 'node-libs-react-native/mock/empty',
//       child_process: 'node-libs-react-native/mock/empty',
//     },
//     // Add ccxt resolver
//     unstable_enablePackageExports: true,
//   },
// };

const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
