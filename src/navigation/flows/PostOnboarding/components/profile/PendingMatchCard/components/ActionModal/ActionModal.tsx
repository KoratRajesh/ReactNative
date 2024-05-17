import { View, Modal, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText, Divider, Show } from '@components';
import { colors } from '@foundation';
import { styles } from './styles';
import type { Props } from './types';
import { Fab } from '..';
import { useSharedValue } from 'react-native-reanimated';
import { Fragment, useMemo } from 'react';

const ActionModal = ({
  isModalVisible,
  onClose,
  onSchmoozePress,
  onSnoozePress,
  onSupervibePress,
}: Props) => {
  const opacity = useSharedValue(1);

  const actionData = useMemo(() => {
    return [
      {
        title: 'Schmooze',
        icon: require('@images/common/SchmoozeNew.webp'),
        functionCall: onSchmoozePress,
      },
      {
        title: 'Supervibe',
        icon: require('@images/match-recommendation-screen/SuperlikeBlue.webp'),
        functionCall: onSupervibePress,
      },
      {
        title: 'Snooze',
        icon: require('@images/common/snooze.webp'),
        functionCall: onSnoozePress,
      },
    ];
  }, [onSnoozePress, onSchmoozePress, onSupervibePress]);

  return (
    <Modal transparent animationType="fade" visible={isModalVisible}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <View style={styles.closeButton}>
          <Fab
            isModalVisible
            floatingButtonOpacity={opacity}
            onModalPress={onClose}
          />
        </View>
        <View style={styles.actionView}>
          {actionData.map(({ title, icon, functionCall }, index) => (
            <Fragment key={title}>
              <Pressable
                style={styles.actionItem}
                onPress={() => {
                  onClose();
                  setTimeout(() => {
                    functionCall();
                  }, 0);
                }}
              >
                <View>
                  <FastImage source={icon} style={styles.icon} />
                </View>
                <StyledText variant="b1-m">{title}</StyledText>
              </Pressable>
              <Show when={index !== actionData.length - 1}>
                <Divider color={colors._newColors.divider.dividerWhiteDiv} />
              </Show>
            </Fragment>
          ))}
        </View>
      </View>
    </Modal>
  );
};

export default ActionModal;
