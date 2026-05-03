import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../../../src/shared/analytics/selectAdapter', () => ({
  __esModule: true,
  selectAdapter: jest.fn(),
  default: jest.fn(),
}));

import { selectAdapter } from '../../../src/shared/analytics/selectAdapter';
import { AnalyticsProvider, useAnalytics } from '../../../src/shared/analytics';

const originalWarn = console.warn;

describe('AnalyticsProvider', () => {
  let analytics;

  beforeEach(() => {
    analytics = null;
    console.warn = jest.fn();
    selectAdapter.mockReset();
  });

  afterAll(() => {
    console.warn = originalWarn;
  });

  const Consumer = () => {
    analytics = useAnalytics();
    return null;
  };

  it('does not block the app when adapter methods fail', async () => {
    selectAdapter.mockReturnValue({
      init: jest.fn(),
      track: jest.fn(async () => {
        throw new Error('track failed');
      }),
      identify: jest.fn(async () => {
        throw new Error('identify failed');
      }),
      reset: jest.fn(async () => {
        throw new Error('reset failed');
      }),
    });

    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <AnalyticsProvider>
          <Consumer />
        </AnalyticsProvider>
      );
    });

    await expect(analytics.track('run_create', { runId: 1 })).resolves.toBeUndefined();
    await expect(analytics.identify('user-1', { role: 'tester' })).resolves.toBeUndefined();
    await expect(analytics.reset()).resolves.toBeUndefined();
    expect(console.warn).toHaveBeenCalled();
  });
});
