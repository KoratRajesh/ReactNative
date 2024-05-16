import { StyledText } from '@components';
import { colors, gradients } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable } from 'react-native';

import FastImage from 'react-native-fast-image';

const PremiumChip = ({ onPress }) => {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={gradients.premiumGradient}
        style={{
          borderRadius: 20,
          padding: 6,
          gap: 4,
          flexDirection: 'row',
          alignContent: 'center',
          alignItems: 'center',
        }}
      >
        <FastImage
          source={require('@images/common/golden-crown.webp')}
          style={{
            height: 16,
            width: 16,
          }}
        />
        <StyledText
          variant="b2-m"
          style={{
            color: colors._newColors.common.white,
          }}
        >
          Get Premium
        </StyledText>
      </LinearGradient>
    </Pressable>
  );
};

export default PremiumChip;
