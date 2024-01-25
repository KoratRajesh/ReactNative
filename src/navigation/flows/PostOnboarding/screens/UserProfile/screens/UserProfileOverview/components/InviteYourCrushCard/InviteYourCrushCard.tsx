import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const InviteYourCrushCard = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage />
      <View
        style={{
          gap: 8,
        }}
      >
        <StyledText
          variant="h4"
          style={{
            color: colors.vampireBlack,
          }}
        >
          Match with your crush?
        </StyledText>
        <StyledText variant="b2-m">
          Send an <StyledText variant="b2-m">anonymous invite.</StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.onyxBlue,
            }}
          >
            If they accept and your compatibility is good, you can schmooze
            them!
          </StyledText>
        </StyledText>
        <BaseButton label="Invite your crush" size="md" />
      </View>
    </View>
  );
};

export default InviteYourCrushCard;
