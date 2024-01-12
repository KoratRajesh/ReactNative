import { StyledText } from '@components';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

import FastImage from 'react-native-fast-image';

const PremiumChip = () => {
  return (
    <LinearGradient
      colors={['#0A575C', '#032022']}
      style={{
        borderRadius: 20,
        padding: 4,
        gap: 4,
        flexDirection: 'row',
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FastImage
        source={require('@images/user-profile/PremiumCrown.webp')}
        style={{
          height: 16,
          width: 16,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          color: colors.white,
        }}
      >
        Get Premium
      </StyledText>
    </LinearGradient>
  );
};

export default PremiumChip;
