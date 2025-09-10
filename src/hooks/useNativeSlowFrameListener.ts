import { useEffect } from 'react';
import { DeviceEventEmitter, Platform } from 'react-native';
import { sendEventTomixPannel } from '@utils/utility';
import FrameMetricsModule from '../modules/FrameMetricsModule';

/**
 * Hook to listen for slow frame events from native Android code
 * and call the sendEventTomixPannel function
 */
export const useNativeSlowFrameListener = () => {
  useEffect(() => {
    if (Platform.OS !== 'android') {
      console.log('Frame metrics monitoring is only available on Android');
      return;
    }

    console.log('Setting up native slow frame listener...');

    // Start the native frame metrics listener
    try {
      FrameMetricsModule.startFrameMetricsListener();
      console.log('Native frame metrics listener started');
    } catch (error) {
      console.error('Failed to start frame metrics listener:', error);
    }

    const subscription = DeviceEventEmitter.addListener(
      'slowFrameDetected',
      (event: { durationInms: number }) => {
        sendEventTomixPannel(event.durationInms);
      }
    );

    console.log('Native slow frame listener set up successfully');

    return () => {
      console.log('Cleaning up native slow frame listener');
      subscription.remove();

      // Stop the native frame metrics listener
      try {
        FrameMetricsModule.stopFrameMetricsListener();
        console.log('Native frame metrics listener stopped');
      } catch (error) {
        console.error('Failed to stop frame metrics listener:', error);
      }
    };
  }, []);
};
