import { CrossIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const ReadReceiptContainer = ({
  onPressCrossIcon,
  onPressGetReadReceipt,
}: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPressGetReadReceipt}>
      <View style={styles.innerWrapper}>
        <StyledText style={styles.text} variant="b2-m">
          Want to know if they read your message?{' '}
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
            YES!
          </StyledText>
        </StyledText>
        <Pressable style={styles.cross} onPress={onPressCrossIcon}>
          <CrossIcon color={colors.primary.yaleBlue} size={20} />
        </Pressable>
      </View>
    </Pressable>
  );
};

export default ReadReceiptContainer;
