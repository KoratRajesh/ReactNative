import { ToastConfig } from 'react-native-toast-message';
import StyledText from '../StyledText';
import { View } from 'react-native';
import { colors } from '@foundation';

const toastConfig: ToastConfig = {
  tomatoToast: ({ text1, props }) => (
    <View
      style={{ height: 60, width: '100%', backgroundColor: colors.redAccent }}
    >
      <StyledText>{text1}</StyledText>
      <StyledText>{props.uuid}</StyledText>
    </View>
  ),
};

export default toastConfig;
