import { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { colors } from '@foundation';

const navigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'slide_from_left',
  contentStyle: { backgroundColor: colors.transparent },
  orientation: 'portrait',
  freezeOnBlur: true,
  animationDuration: 300,
};

export default navigatorOptions;
