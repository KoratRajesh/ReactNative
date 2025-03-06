import { useCallback, useRef, useState } from 'react';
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
import {
  useDeleteMemeMutation,
  useFetchMemesQuery,
  useFetchUgcProfile,
  useTogglePublishSectionMutation,
} from '@hooks';
import { colors, dimensions } from '@foundation';
import { PinSection } from './components';
import { AnalyticsManager, EventEnum } from '@managers';
import useDeleteMemes from '../../../../utils/useDeleteMemes';

const MemeOptions = ({ onClose, item, onPressPrivacySettings }: Props) => {
  const isPinned = 'isPinned' in item && item.isPinned ? true : false;
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isDeleteOnlyFor = useRef(0);

  const isProfileSection =
    item.parentSection === 'profile' && item.publishSections.includes(1);
  const isMemeverseSection =
    item.parentSection === 'memeverse' && item.publishSections.includes(2);
  const seprateDeleteTitle = isMemeverseSection
    ? 'Remove from memeverse'
    : isProfileSection
    ? 'Remove from profile'
    : '';
  const openSeprateDeleteModal = () => {
    isDeleteOnlyFor.current = isMemeverseSection ? 2 : isProfileSection ? 1 : 0;
    setIsDeleteModalVisible(true);
  };
  const openDeleteModal = () => {
    isDeleteOnlyFor.current = 0;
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
  const { mutate: updatePublishSection } = useTogglePublishSectionMutation({
    onSuccess: () => {
      setIsLoading(false);
      setTimeout(() => {
        reloadData();
      }, 500);
      setTimeout(() => {
        onClose();
      }, 10);
    },
  });

  const { refetch } = useFetchUgcProfile({});
  const { refetch: refetchMemeverse } = useFetchMemesQuery({
    publishSection: 2,
  });
  const { refetch: refetchProfile } = useFetchMemesQuery({
    publishSection: 1,
  });
  const reloadData = useCallback(async () => {
    setIsLoading(true);
    await refetchMemeverse();
    await refetchProfile();
    await refetch();
    setIsLoading(false);
  }, [refetchProfile, refetchMemeverse, refetch]);

  const deleteMeme = () => {
    if (isDeleteOnlyFor.current > 0) {
      updatePublishSection({
        memeId: item.ugcMemeId,
        publish_sections: [isDeleteOnlyFor.current === 1 ? 2 : 1],
      });
    } else {
      mutate({ ugc_meme_ids: [item.ugcMemeId] });
    }
    setTimeout(() => {
      setIsDeleteModalVisible(false);
    }, 10);
  };
  const pinIcon = !isPinned ? (
    <PinIcon color={colors.common.black} size={dimensions[4]} />
  ) : (
    <UnpinIcon color={colors.common.black} size={dimensions[4]} />
  );

  const pinLabel = isPinned ? 'Unpin' : 'Pin';
  const { determineTextKey } = useDeleteMemes({
    publishSection: item.parentSection === 'memeverse' ? 2 : 1,
  });
  const textKey =
    isDeleteOnlyFor.current === 1
      ? 'profile_only_del'
      : isDeleteOnlyFor.current === 2
      ? 'memeverse_only_del'
      : determineTextKey(item.publishSections);

  return (
    <View style={styles.wrapper}>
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
        <SettingsIcon color={colors.common.black} size={dimensions[4]} />
      </Pressable>
      <Divider />
      <Show when={item.isDeletable}>
        <>
          <Show when={item.publishSections.length === 2}>
            <>
              <Pressable
                style={styles.optionWrapper}
                onPress={openSeprateDeleteModal}
              >
                <StyledText
                  style={{ color: colors.semantics.cinnamonRed, flex: 1 }}
                  variant="b2-m"
                >
                  {seprateDeleteTitle}
                </StyledText>
                <DeleteIcon
                  color={colors.semantics.cinnamonRed}
                  size={dimensions[5]}
                  strokeWidth={2}
                />
              </Pressable>
              <Divider />
            </>
          </Show>
          <Pressable style={styles.optionWrapper} onPress={openDeleteModal}>
            <StyledText
              style={{ color: colors.semantics.cinnamonRed }}
              variant="b2-m"
            >
              Delete
            </StyledText>
            <DeleteIcon
              color={colors.semantics.cinnamonRed}
              size={dimensions[5]}
              strokeWidth={2}
            />
          </Pressable>
        </>
      </Show>

      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[item.ugcMemeId]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={textKey}
        onClose={onClose}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </View>
  );
};

export default MemeOptions;
