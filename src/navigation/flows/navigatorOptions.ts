import { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { colors } from '@foundation';
import { Platform } from 'react-native';

const navigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: Platform.OS === 'ios' ? 'slide_from_right' : 'default',
  contentStyle: { backgroundColor: colors.common.transparent },
  orientation: 'portrait',
  freezeOnBlur: true,
  animationDuration: Platform.OS === 'ios' ? 300 : 0,
};

export default navigatorOptions;
