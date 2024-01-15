import { InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';

const NoConnectionCard = () => {
  return (
    <View
      style={{
        width: '100%',
        backgroundColor: colors.cardGreenColor,
        borderWidth: 1.2,
        borderColor: colors.darkGreen,
        borderRadius: 12,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 4,
        }}
      >
        <InfoIcon color={colors.darkGreen} size={16} />
        <StyledText variant="b2-b">Oops!</StyledText>
      </View>
      <StyledText
        variant="c1-m"
        style={{
          color: colors.onyxBlue,
        }}
      >
        We could not generate top suggestions. Looks like you are the first in
        your friends to join us, bring ‘em all to Schmooze ;)
      </StyledText>
    </View>
  );
};

export default NoConnectionCard;
