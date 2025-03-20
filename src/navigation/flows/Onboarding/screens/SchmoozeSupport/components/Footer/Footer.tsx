import { View } from 'react-native';
import { BaseButton, InfoIcon, StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import { colors } from '@foundation';

const SavePromtFooter = ({ isDisabled, isLoading, onPressSend }: Props) => {
  return (
    <View style={styles.wrap}>
      <View style={styles.extraInfo}>
        <View>
          <InfoIcon color={colors.typography.onyx} size={12} />
        </View>
        <View>
          <StyledText variant="c1-m">
            If you are unwilling to share the above, you are under 18 as per DoB
            added and cannot use Schmooze.{' '}
          </StyledText>
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.buttonWrap}>
          <BaseButton
            isDisabled={isDisabled}
            isLoading={isLoading}
            label="Send"
            onPress={onPressSend}
          />
        </View>
      </View>
    </View>
  );
};

export default SavePromtFooter;
