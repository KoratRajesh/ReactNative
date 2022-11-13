import { NativeStackNavigationOptions } from '@react-navigation/native-stack';

export const rootNavigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  contentStyle: {
    backgroundColor: 'transparent',
  },
  orientation: 'portrait',
};
