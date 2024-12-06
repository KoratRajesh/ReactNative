import { GrowthBook } from '@growthbook/growthbook-react';

class ABTestingManager {
  static growthbook: GrowthBook;

  static init = async () => {
    this.growthbook = new GrowthBook({
      apiHost: 'https://cdn.growthbook.io',
      clientKey: 'sdk-DeX4x7KwVD8xfZ',
      enableDevMode: true,
      trackingCallback: (experiment, result) => {
        // TODO: Use your real analytics tracking system
        console.log('Viewed Experiment', {
          experimentId: experiment.key,
          variationId: result.key,
        });
      },
    });

    this.growthbook.init({ streaming: true });
  };
}

export default ABTestingManager;
