import { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { colors } from '@schmoozedating/oasis/foundation';

const navigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  contentStyle: { backgroundColor: colors.transparent },
  orientation: 'portrait',
  freezeOnBlur: true,
};

export default navigatorOptions;
