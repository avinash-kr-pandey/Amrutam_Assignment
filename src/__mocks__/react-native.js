module.exports = {
  AppState: {
    addEventListener: () => ({
      remove: () => {},
    }),
  },
  StyleSheet: {
    create: (obj) => obj,
  },
  Platform: {
    OS: 'ios',
    select: (obj) => obj.ios,
  },
  Dimensions: {
    get: () => ({ width: 375, height: 812 }),
  },
};
