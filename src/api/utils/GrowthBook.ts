import { Experiment, GrowthBook, Result } from '@growthbook/growthbook';
import { AnalyticsManager, EventEnum } from '@managers';

const growthbook = new GrowthBook({
  apiHost: 'https://cdn.growthbook.io',
  clientKey: 'sdk-DeX4x7KwVD8xfZ',
  enableDevMode: true,
  trackingCallback: (
    experiment: Experiment<unknown>,
    result: Result<unknown>
  ) => {
    AnalyticsManager.mixpanel.track(EventEnum.GrowthBookExperimentStarted, {
      'Experiment name': experiment.key,
      'Variant name': result.variationId,
      $source: 'growthbook',
    });
  },
});

export default growthbook;
