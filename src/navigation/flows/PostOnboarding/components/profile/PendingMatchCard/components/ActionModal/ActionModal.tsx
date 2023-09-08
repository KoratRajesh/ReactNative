import { View, Modal, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText, Divider } from '@components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';
import { Fab } from '..';
import { useSharedValue } from 'react-native-reanimated';

const ActionModal = ({
  isModalVisible,
  onClose,
  navigateToRizz,
  onSchmoozePress,
  onSupervibePress,
}: Props) => {
  const opacity = useSharedValue(1);
  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <View style={styles.closeButton}>
          <Fab
            isModalVisible
            floatingButtonOpacity={opacity}
            navigateToRizz={onClose}
            showRizz={false}
            onModalPress={onClose}
          />
        </View>
        <View style={styles.actionView}>
          <Pressable
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
            }}
            onPress={() => {
              navigateToRizz();
              onClose();
            }}
          >
            <FastImage
              source={require('@images/match-recommendation-screen/blueThunder.webp')}
              style={styles.icon}
            />
            <StyledText variant="b1-m">Compliments</StyledText>
          </Pressable>
          <Divider color={colors.divider2} />
          <Pressable
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
            }}
            onPress={() => {
              onSupervibePress();
              onClose();
            }}
          >
            <View>
              <FastImage
                source={require('@images/match-recommendation-screen/SuperlikeBlue.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText variant="b1-m">Supervibe</StyledText>
          </Pressable>
          <Divider color={colors.divider2} />

          <Pressable
            style={{
              flexDirection: 'row',
              gap: dimensions[3],
            }}
            onPress={onSchmoozePress}
          >
            <View>
              <FastImage
                source={require('@images/common/SchmoozeNew.webp')}
                style={styles.icon}
              />
            </View>

            <StyledText variant="b1-m">Schmooze</StyledText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default ActionModal;
