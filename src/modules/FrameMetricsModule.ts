import { NativeEventEmitter, NativeModules } from 'react-native';

interface FrameMetricsModuleInterface {
  startFrameMetricsListener(): void;
  stopFrameMetricsListener(): void;
}

const { FrameMetricsModule } = NativeModules;

const frameMetricsEventEmitter = new NativeEventEmitter(FrameMetricsModule);

export { frameMetricsEventEmitter };
export default FrameMetricsModule as FrameMetricsModuleInterface;
