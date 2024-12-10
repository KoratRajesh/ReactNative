import AnalyticsManager from './AnalyticsManager';
import { GrowthBook } from '@growthbook/growthbook-react';

class ABTestingManager {
  static growthbook: GrowthBook;

  static init = async () => {
    if (this.growthbook) return;

    this.growthbook = new GrowthBook({
      apiHost: 'https://cdn.growthbook.io',
      clientKey: 'sdk-DeX4x7KwVD8xfZ',
      enableDevMode: true,
      trackingCallback: (experiment, result) => {
        AnalyticsManager.mixpanel.track('$experiment_started', {
          'Experiment name': experiment.key,
          'Variant name': result.variationId,
          $source: 'growthbook',
        });
      },
    });

    this.growthbook.init({ streaming: true });
  };
}

export default ABTestingManager;
