import { Experiment, GrowthBook, Result } from '@growthbook/growthbook';
import { AnalyticsManager, EventEnum } from '@managers';

const growthbook = new GrowthBook({
  apiHost: 'https://cdn.growthbook.io',
  clientKey: 'sdk-DeX4x7KwVD8xfZ',
  trackingCallback: (
    experiment: Experiment<unknown>,
    result: Result<unknown>
  ) => {
    console.log('>>tracking callback', experiment, result);
    AnalyticsManager.mixpanel.track(EventEnum.GrowthBookExperimentStarted, {
      'Experiment name': experiment.key,
      'Variant name': result.variationId,
      $source: 'growthbook',
      remainingData: JSON.stringify(result),
    });
  },
});

export default growthbook;
