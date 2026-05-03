import { analyticsAPI } from '../../api/analyticsAPI';

const createHttpAdapter = ({ endpoint = '' } = {}) => ({
  init() {},
  async track(eventName, properties = {}) {
    await analyticsAPI.trackEvent({
      eventName,
      properties,
      occurredAt: new Date().toISOString(),
    }, endpoint);
  },
  async identify(userId, traits = {}) {
    await analyticsAPI.trackEvent({
      eventName: '$identify',
      userId: userId == null ? null : String(userId),
      properties: traits,
      occurredAt: new Date().toISOString(),
    }, endpoint);
  },
  async reset() {
    await analyticsAPI.trackEvent({
      eventName: '$reset',
      occurredAt: new Date().toISOString(),
    }, endpoint);
  },
});

export default createHttpAdapter;
