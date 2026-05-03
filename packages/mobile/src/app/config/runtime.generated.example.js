const runtimeConfig = {
  environment: 'local',
  apiBaseUrl: 'http://127.0.0.1:18080',
  proxyTarget: 'http://127.0.0.1:8080',
  demoTestLoginEnabled: true,
  analyticsProvider: 'log',
  analyticsEndpoint: '',
  adminDebugEnabled: false,
};

export default runtimeConfig;
