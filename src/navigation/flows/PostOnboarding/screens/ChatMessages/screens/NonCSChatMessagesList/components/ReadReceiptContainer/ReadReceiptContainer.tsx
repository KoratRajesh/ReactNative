import { CrossIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';

import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';

const ReadReceiptContainer = ({
  onPressCrossIcon,
  onPressGetReadReceipt,
}: Props) => {
  return (
    <View
      style={{
        width: '100%',
        backgroundColor: colors.background.arcticBlue,
      }}
    >
      <Pressable style={styles.wrapper} onPress={onPressGetReadReceipt}>
        <View style={styles.innerWrapper}>
          <StyledText style={styles.text} variant="b2-m">
            Want to know if they read your message?{' '}
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b2-m"
            >
              Yes!
            </StyledText>
          </StyledText>
          <Pressable style={styles.cross} onPress={onPressCrossIcon}>
            <CrossIcon color={colors.typography.tDisabled} size={18} />
          </Pressable>
        </View>
      </Pressable>
    </View>
  );
};

export default ReadReceiptContainer;
