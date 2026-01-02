import { BlurView, StyledText, TextButton } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { styles } from './styles';
import type { Props } from './types';

export const textMapping = {
  profile: {
    title: 'Delete this meme?',
    subTitle:
      'It will be permanently removed from your profile and cannot be restored.',
    secondaryButton: 'Delete',
  },
  memeverse: {
    title: 'Delete this meme?',
    subTitle:
      'It will be permanently removed from memeverse. It cannot be published again.',
    secondaryButton: 'Delete',
  },
  profile_only_del: {
    title: 'Remove from profile?',
    subTitle:
      'It will be removed from your profile, you can change this later in privacy settings.',
    secondaryButton: 'Remove',
  },
  memeverse_only_del: {
    title: 'Remove from memeverse?',
    subTitle:
      'It will be removed from memeverse, you can change this later in privacy settings.',
    secondaryButton: 'Remove',
  },
  profile_memeverse: {
    title: 'Delete this meme?',
    subTitle:
      'It will be permanently removed from your memes and cannot be published again.',
    secondaryButton: 'Delete',
  },
  deselect_both: {
    title: 'Then delete this meme',
    subTitle:
      'You cannot deselect both options. Please delete the meme if required.',
    secondaryButton: 'Delete',
  },
};

const getTitleText = (type: string) => {
  return textMapping[type in textMapping ? type : 'memeverse']['title'] ?? '';
};
const getSubTitleText = (type: string) => {
  return (
    textMapping[type in textMapping ? type : 'memeverse']['subTitle'] ?? ''
  );
};
const getSecondaryButtonTitle = (type: string) => {
  return (
    textMapping[type in textMapping ? type : 'memeverse']['secondaryButton'] ??
    ''
  );
};

const DeleteMemeModal = ({
  ids,
  isVisible,
  onClose,
  deleteMeme,
  isLoading,
  textKey,
  onCancel,
}: Props) => {
  const textKeyToMap = textKey in textMapping ? textKey : 'memeverse';
  const onPressCancel = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDeletePopup,
      eventName: 'Cancel Button',
      properties: { ugcMemeIds: ids },
    }).then(() => {
      if (onCancel) {
        onCancel();
      }
      onClose();
    });
  };

  const onPressDelete = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDeletePopup,
      eventName: 'Delete Button',
      properties: { ugcMemeIds: ids },
    }).then(() => deleteMeme());
  };

  return (
    <ModalWrapper
      transparent
      animationType="fade"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose}>
          <BlurView style={styles.background} />
        </Pressable>
        <View style={styles.carouselWrapper}>
          <View style={styles.alertWrapper}>
            <StyledText variant="h3">
              {getTitleText(textKeyToMap ?? 'memeverse')}
            </StyledText>
            <View style={styles.dustbinView}>
              <FastImage
                source={require('@images/common/dustbin.webp')}
                style={styles.dustbin}
              />
              <StyledText style={styles.deleteText} variant="b1">
                {getSubTitleText(textKeyToMap ?? 'memeverse')}
              </StyledText>
            </View>
            <View style={styles.buttons}>
              <TextButton
                colorScheme="blue"
                label="Cancel"
                onPress={onPressCancel}
              />
              <TextButton
                colorScheme="red"
                isDisabled={isLoading}
                label={getSecondaryButtonTitle(textKeyToMap ?? 'memeverse')}
                onPress={onPressDelete}
              />
            </View>
          </View>
        </View>
      </View>
    </ModalWrapper>
  );
};

export default DeleteMemeModal;
