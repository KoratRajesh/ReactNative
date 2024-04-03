import { BaseButton } from '@components';
import { View } from 'react-native';

const WeMetGuideSheet = ({ onDismiss }) => {
  return (
    <View
      style={{
        gap: 12,
      }}
    >
      <BaseButton label="Ok, got it" onPress={onDismiss} />
    </View>
  );
};

export default WeMetGuideSheet;
