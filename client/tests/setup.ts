// Reanimated's Jest build has no native CSS event module, so its start-up hook throws. Nothing here needs it.
jest.mock('../node_modules/react-native-reanimated/src/css/native/proxy', () => ({
  ...jest.requireActual('../node_modules/react-native-reanimated/src/css/native/proxy'),
  setCSSEventHandler: () => {},
}));
