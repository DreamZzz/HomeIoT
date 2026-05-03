import runtimeConfig from '../../app/config/runtime';
import LogAdapter from './adapters/LogAdapter';
import NoopAdapter from './adapters/NoopAdapter';
import createHttpAdapter from './adapters/HttpAdapter';

export const selectAdapter = () => {
  const provider = (runtimeConfig.analyticsProvider || '').toLowerCase();

  if (provider === 'http') {
    return createHttpAdapter({
      endpoint: runtimeConfig.analyticsEndpoint,
    });
  }

  if (provider === 'noop') {
    return NoopAdapter;
  }

  if (provider === 'log') {
    return LogAdapter;
  }

  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    return LogAdapter;
  }

  return NoopAdapter;
};

export default selectAdapter;
