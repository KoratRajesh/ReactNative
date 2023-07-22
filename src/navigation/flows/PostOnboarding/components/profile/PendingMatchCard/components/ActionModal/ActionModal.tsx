import { View, Modal, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { StyledText, Divider } from '@components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';

const ActionModal = ({ isModalVisible, onClose }: Props) => {
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <View style={styles.actionView}>
          <View style={{ flexDirection: 'row', gap: dimensions[3] }}>
            <View>
              <Image
                source={require('@images/match-recommendation-screen/blueThunder.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText variant="b1-m">Rizz centre</StyledText>
          </View>
          <Divider color={colors.divider2} />
          <View style={{ flexDirection: 'row', gap: dimensions[3] }}>
            <View>
              <Image
                source={require('@images/match-recommendation-screen/SuperlikeBlue.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText variant="b1-m">Super Like</StyledText>
          </View>
          <Divider color={colors.divider2} />

          <View style={{ flexDirection: 'row', gap: dimensions[3] }}>
            <View>
              <Image
                source={require('@images/common/schmooze.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText variant="b1-m">Schmooze</StyledText>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ActionModal;
