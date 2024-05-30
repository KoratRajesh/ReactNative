import { InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
const SubscriptionInfo = ({ variant, onPress }: Props) => {
  return (
    <Pressable
      style={[
        styles.tipWrapper,
        { borderWidth: variant === 'outlined' ? 1.2 : 0 },
      ]}
      onPress={onPress}
    >
      <View style={styles.infoIcon}>
        <InfoIcon color={colors.typography.onyx} size={16} />
      </View>
      <StyledText style={styles.tooltipText} variant="b2-m">
        {'Unused Supervibes and compliments expire at the end of every week'}
      </StyledText>
    </Pressable>
  );
};

export default SubscriptionInfo;
