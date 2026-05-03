const LogAdapter = {
  init() {},
  track(eventName, properties = {}) {
    console.debug('[analytics]', eventName, properties);
  },
  identify(userId, traits = {}) {
    console.debug('[analytics] identify', userId, traits);
  },
  reset() {
    console.debug('[analytics] reset');
  },
};

export default LogAdapter;
