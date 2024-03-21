import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import {
  DeleteIcon,
  DeleteMemeModal,
  Divider,
  LoadingModal,
  PinIcon,
  SettingsIcon,
  Show,
  StyledText,
  UnpinIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { useDeleteMemeMutation } from '@hooks';

import useDeleteMemes from '../../../../utils/useDeleteMemes';

import { PinSection } from './components';

import styles from './styles';
import { Props } from './types';

const MemeOptionsSheet = ({ meme, onClose, onPressPrivacySettings }: Props) => {
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isPinned = meme?.isPinned ?? false;
  const pinIcon = !isPinned ? (
    <PinIcon color={colors.black} size={dimensions[5]} />
  ) : (
    <UnpinIcon color={colors.black} size={dimensions[5]} />
  );
  const { mutate } = useDeleteMemeMutation({
    publishSection: meme?.parentSection === 'memeverse' ? 2 : 1,
    onMutate: () => setIsLoading(true),
    onError: () => setIsLoading(false),
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        onClose();
      }, 10);
    },
  });

  const pinLabel = isPinned ? 'Unpin this meme' : 'Pin this meme';
  const { determineTextKey } = useDeleteMemes({
    publishSection: meme?.parentSection === 'memeverse' ? 2 : 1,
  });

  const openDeleteModal = () => {
    AnalyticsManager.logEvent({
      eventName: 'Long press-Delete',
      eventType: EventEnum.UGCMyMemeScreen,
      properties: {
        id: meme?.ugcMemeId ?? 0,
        section: meme?.parentSection ?? '',
      },
    });
    setIsDeleteModalVisible(true);
  };
  const onPinPress = () => {
    onClose();
    AnalyticsManager.logEvent({
      eventName: `Long press-${isPinned ? 'Unpin' : 'Pin'}`,
      eventType: EventEnum.UGCMyMemeScreen,
      properties: {
        id: meme?.ugcMemeId ?? 0,
        section: meme?.parentSection ?? '',
      },
    });
  };
  const onPressPrivacy = () => {
    AnalyticsManager.logEvent({
      eventName: 'Long press-Privacy',
      eventType: EventEnum.UGCMyMemeScreen,
      properties: {
        id: meme?.ugcMemeId ?? 0,
        section: meme?.parentSection ?? '',
      },
    });
    onPressPrivacySettings();
  };

  const deleteMeme = () => {
    mutate({ ugc_meme_ids: [meme?.ugcMemeId ?? 0] });
    setTimeout(() => {
      setIsDeleteModalVisible(false);
    }, 10);
  };

  return (
    <View style={styles.wrapper}>
      <FastImage
        source={{ uri: meme?.thumbnailUrl ?? '' }}
        style={styles.image}
      />
      <View>
        <Show when={meme?.parentSection === 'profile'}>
          <>
            <PinSection
              isPinned={isPinned}
              setIsLoading={setIsLoading}
              ugcMemeId={meme?.ugcMemeId ?? 0}
              onClose={onClose}
              onPress={onPinPress}
            >
              <View style={styles.optionWrapper}>
                {pinIcon}
                <StyledText>{pinLabel}</StyledText>
              </View>
            </PinSection>
            <Divider />
          </>
        </Show>
        <Pressable style={styles.optionWrapper} onPress={onPressPrivacy}>
          <SettingsIcon color={colors.black} size={dimensions[5]} />
          <StyledText>Privacy settings</StyledText>
        </Pressable>
        <Divider />
        <Pressable style={styles.optionWrapper} onPress={openDeleteModal}>
          <DeleteIcon color={colors.cinnabarRed} size={dimensions[5]} />
          <StyledText style={{ color: colors.cinnabarRed }}>Delete</StyledText>
        </Pressable>
      </View>

      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[meme?.ugcMemeId ?? 0]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={determineTextKey(meme?.publishSections ?? [])}
        onClose={onClose}
      />
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemeOptionsSheet;
