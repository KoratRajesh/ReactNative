import { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { colors } from '@foundation';

export const navigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  contentStyle: { backgroundColor: colors.transparent },
  orientation: 'portrait',
};
