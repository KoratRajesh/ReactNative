import { View, Modal, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { StyledText, Divider } from '@components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';

const ActionModal = ({
  isModalVisible,
  onClose,
  navigateToRizz,
  onSchmoozePress,
  onSupervibePress,
}: Props) => {
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <View style={styles.actionView}>
          <Pressable
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
              paddingHorizontal: dimensions[5],
            }}
            onPress={() => {
              navigateToRizz();
              onClose();
            }}
          >
            <View>
              <Image
                source={require('@images/match-recommendation-screen/blueThunder.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText variant="b2-m">Rizz center</StyledText>
          </Pressable>
          <Divider color={colors.divider2} />
          <Pressable
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
              paddingHorizontal: dimensions[5],
            }}
            onPress={() => {
              onSupervibePress();
              onClose();
            }}
          >
            <View>
              <Image
                source={require('@images/match-recommendation-screen/SuperlikeBlue.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText variant="b2-m">Superlike</StyledText>
          </Pressable>
          <Divider color={colors.divider2} />

          <Pressable
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
              paddingHorizontal: dimensions[5],
            }}
            onPress={onSchmoozePress}
          >
            <View>
              <Image
                source={require('@images/common/SchmoozeNew.webp')}
                style={styles.icon}
              />
            </View>

            <StyledText variant="b2-m">Schmooze</StyledText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default ActionModal;
