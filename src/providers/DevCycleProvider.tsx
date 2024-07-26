import { ReactNode } from 'react';
import DeviceInfo from 'react-native-device-info';
import { withDevCycleProvider } from '@devcycle/react-native-client-sdk';
import '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Global assignment for DeviceInfo
global.DeviceInfo = DeviceInfo;
const devCycleKey = Constants.expoConfig?.extra?.devCycleKey;

interface Props {
  children?: ReactNode;
}
const DevCycleProvider = ({ children }: Props) => {
  return children;
};

// Wrap DevCycleProvider with withDevCycleProvider
export default withDevCycleProvider({ sdkKey: devCycleKey })(DevCycleProvider);
