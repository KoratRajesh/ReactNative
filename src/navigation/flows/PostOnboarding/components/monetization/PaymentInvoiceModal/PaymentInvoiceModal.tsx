import { View, Modal, Pressable } from 'react-native';

import { styles } from './styles';
import type { Props } from './types';
import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { Image } from 'expo-image';

const metaData = {
  SUPERLIKE: {
    source: require('@images/user-profile/SuperlikeCircle.webp'),
    metaText: `Really like someone? Use Supervibe to let them know :)`,
  },
  COMPLIMENT: {
    source: require('@images/user-profile/ThunderCircle.webp'),
    metaText: `Tell them why you like them before you match`,
  },
  TWO_X_MEMES: {
    source: require('@images/user-profile/2xMeme.webp'),
    metaText: `You have 1x more memes left to swipe!`,
  },
};
const PaymentInvoiceModal = ({
  isModalVisible,
  onClose,
  type,
  title,
}: Props) => {
  const { source, metaText } = metaData[type];
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <View style={styles.actionView}>
          <Image source={source} style={styles.lottie} />
          <View style={styles.textGroup}>
            <StyledText style={styles.text} variant="h3">
              {title}
            </StyledText>
            <StyledText
              style={[styles.text, { color: colors.onyxBlue }]}
              variant="b1-m"
            >
              {metaText}
            </StyledText>
          </View>
          <View style={{ width: '100%' }}>
            <BaseButton label="Got it" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PaymentInvoiceModal;
