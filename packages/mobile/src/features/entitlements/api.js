import apiClient from '../../shared/api/client';

const pickFirstValue = (...values) => values.find((value) => value !== undefined && value !== null);

const normalizeNumber = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const normalizeText = (value, fallback = '') => {
  if (typeof value !== 'string') {
    return fallback;
  }

  const normalized = value.trim();
  return normalized || fallback;
};

export const normalizeEntitlement = (payload = {}) => {
  const dailyQuota = normalizeNumber(pickFirstValue(payload.dailyQuota, payload.quota, payload.dailyLimit));
  const usedToday = normalizeNumber(pickFirstValue(payload.usedToday, payload.consumedToday, payload.usageToday));
  const freeRemaining = normalizeNumber(
    pickFirstValue(
      payload.freeRemaining,
      payload.remainingToday,
      dailyQuota !== null && usedToday !== null ? Math.max(dailyQuota - usedToday, 0) : null
    )
  );

  return {
    dailyQuota,
    usedToday,
    freeRemaining,
    creditBalance: normalizeNumber(pickFirstValue(payload.creditBalance, payload.balance, payload.credits)),
    allowed: payload.allowed !== false,
    blockingReason: normalizeText(payload.blockingReason || payload.reason),
  };
};

export const entitlementAPI = {
  getMyEntitlement: () => apiClient.get('/v1/entitlements/me'),
};

