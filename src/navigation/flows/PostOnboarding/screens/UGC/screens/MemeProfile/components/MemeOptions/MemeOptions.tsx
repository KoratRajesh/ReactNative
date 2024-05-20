import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import {
  Divider,
  Show,
  StyledText,
  DeleteMemeModal,
  LoadingModal,
  SettingsIcon,
  DeleteIcon,
  PinIcon,
  UnpinIcon,
} from '@components';

import styles from './styles';
// import { MemeProfileNavigationProp } from '../../types';
import { Props } from './types';
import { useDeleteMemeMutation } from '@hooks';
import { colors, dimensions } from '@foundation';
import { PinSection } from './components';
import { AnalyticsManager, EventEnum } from '@managers';
import useDeleteMemes from '../../../../utils/useDeleteMemes';

const MemeOptions = ({ onClose, item, onPressPrivacySettings }: Props) => {
  const isPinned = item.isPinned;
  // const navigation = useNavigation<MemeProfileNavigationProp>();
  // for the meme delete modal
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // const navigateToUgcActions = useCallback(() => {
  //   onClose();
  //   setTimeout(() => {
  //     navigation.navigate('UgcActions', {
  //       ugcMemeId: item.ugcMemeId,
  //     });
  //   }, 200);
  // }, [item.ugcMemeId, navigation, onClose]);

  const openDeleteModal = () => {
    AnalyticsManager.logEvent({
      eventName: 'Long press-Delete',
      eventType: EventEnum.UGCMyMemeScreen,
      properties: {
        id: item.ugcMemeId,
        section: item.parentSection,
      },
    });
    setIsDeleteModalVisible(true);
  };
  const onPinPress = () => {
    AnalyticsManager.logEvent({
      eventName: `Long press-${isPinned ? 'Unpin' : 'Pin'}`,
      eventType: EventEnum.UGCMyMemeScreen,
      properties: {
        id: item.ugcMemeId,
        section: item.parentSection,
      },
    });
  };
  const onPressPrivacy = () => {
    AnalyticsManager.logEvent({
      eventName: 'Long press-Privacy',
      eventType: EventEnum.UGCMyMemeScreen,
      properties: {
        id: item.ugcMemeId,
        section: item.parentSection,
      },
    });
    onPressPrivacySettings();
  };

  const { mutate } = useDeleteMemeMutation({
    publishSection: item.parentSection === 'memeverse' ? 2 : 1,
    onMutate: () => setIsLoading(true),
    onError: () => setIsLoading(false),
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        onClose();
      }, 10);
    },
  });
  const deleteMeme = () => {
    mutate({ ugc_meme_ids: [item.ugcMemeId] });
    setTimeout(() => {
      setIsDeleteModalVisible(false);
    }, 10);
  };
  const pinIcon = !isPinned ? (
    <PinIcon color={colors._newColors.common.black} size={dimensions[4]} />
  ) : (
    <UnpinIcon color={colors._newColors.common.black} size={dimensions[4]} />
  );

  const pinLabel = isPinned ? 'Unpin' : 'Pin';
  const { determineTextKey } = useDeleteMemes({
    publishSection: item.parentSection === 'memeverse' ? 2 : 1,
  });
  return (
    <View style={styles.wrapper}>
      {/* <Pressable style={styles.optionWrapper} onPress={navigateToUgcActions}>
        <StyledText variant="b2-m">Select</StyledText>
        <SelectIcon color={colors._newColors.common.black} size={dimensions[4]} />
      </Pressable> */}
      <Divider />
      <Show when={item.parentSection === 'profile'}>
        <>
          <PinSection
            isPinned={isPinned}
            setIsLoading={setIsLoading}
            ugcMemeId={item.ugcMemeId}
            onClose={onClose}
            onPress={onPinPress}
          >
            <View style={styles.pinWrapper}>
              <StyledText variant="b2-m">{pinLabel}</StyledText>
              {pinIcon}
            </View>
          </PinSection>
          <Divider />
        </>
      </Show>
      <Pressable style={styles.optionWrapper} onPress={onPressPrivacy}>
        <StyledText variant="b2-m">Privacy settings</StyledText>
        <SettingsIcon
          color={colors._newColors.common.black}
          size={dimensions[4]}
        />
      </Pressable>
      <Divider />
      <Show when={item.isDeletable}>
        <Pressable style={styles.optionWrapper} onPress={openDeleteModal}>
          <StyledText
            style={{ color: colors._newColors.semantics.cinnamonRed }}
            variant="b2-m"
          >
            Delete
          </StyledText>
          <DeleteIcon
            color={colors._newColors.semantics.cinnamonRed}
            size={dimensions[5]}
            strokeWidth={2}
          />
        </Pressable>
      </Show>

      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[item.ugcMemeId]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={determineTextKey(item.publishSections)}
        onClose={onClose}
      />
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemeOptions;
