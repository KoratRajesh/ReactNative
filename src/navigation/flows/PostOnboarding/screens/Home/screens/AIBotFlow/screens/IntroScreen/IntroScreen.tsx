import { BaseButton, ScreenFrame } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';

const IntroScreen = () => {
  return (
    <ScreenFrame>
      <View style={{ flex: 1 }} />
      <View
        style={{
          paddingHorizontal: 20,
          bottom: 20,
        }}
      >
        <BaseButton
          label="Welcome in"
          textColor={colors.primary.yaleBlue}
          variant={'offWhite'}
        />
      </View>
    </ScreenFrame>
  );
};

export default IntroScreen;
