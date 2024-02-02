import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Props } from './types';
import { ModalProperties } from '../../types';

import MemeOptionsModal from '../MemeOptionsModal';
import UgcSingleMeme from '../UgcSingleMeme';
import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import {
  BottomSheet,
  BottomSheetRef,
  DeleteMemeModal,
  Show,
  TickIcon,
} from '@components';
import { colors } from '@foundation';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';
import { useDeleteMemeMutation, useTogglePublishSectionMutation } from '@hooks';
import { useToggleUgcSections } from '../../../../utils';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';
import { ModerationModal } from '../../../UgcMemePreview/components';
import { useIsFocused } from '@react-navigation/native';
import { arraysContainSameItems } from '@utils';

const initialModalData: ModalProperties = {
  coordinates: {
    x: 0,
    y: 0,
    height: 188,
    width: 0,
  },
  showOptions: false,
  visible: false,
  index: 0,
};

const NewMemeItem = ({
  item,
  index,
  onPress,
  disablePress = false,
  isSelectable = false,
  isSelected = false,
  isFirstUpload,
}: Props) => {
  const privacySheetRef = useRef<BottomSheetRef>(null);
  const newPublishSections = new Set(item.publishSections);
  const [privacySettings, setPrivacySettings] =
    useState<Set<number>>(newPublishSections);

  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);
  const [isLoading, setIsLoading] = useState(false);
  const [isModerationModalVisible, setIsModerationModalVisible] =
    useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const { mutate: deleteMutate } = useDeleteMemeMutation({
    publishSection: item.parentSection === 'profile' ? 1 : 2,
    onMutate: () => setIsLoading(true),
  });

  const closeDeleteModal = () => setIsDeleteModalVisible(false);
  const deleteMeme = () => {
    deleteMutate({ ugc_meme_ids: [item.ugcMemeId] });
    setIsLoading(false);
  };

  const { handleToggle } = useToggleUgcSections({
    memeId: modalProperties.meme?.ugcMemeId ?? 0,
  });
  const { mutate } = useTogglePublishSectionMutation({
    onSuccess: () => {
      setTimeout(() => {
        const updatedState = new Set(privacySettings);
        const prevState = new Set(modalProperties.meme?.publishSections ?? []);

        handleToggle(prevState, updatedState);
      }, 100);
    },
  });
  const onChange = useCallback(
    (id: number) => {
      const setCopy = new Set(privacySettings);
      if (setCopy.has(id)) {
        if (setCopy.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            visibilityTime: 2000,
            props: {
              text1: `Select at least one to continue`,
              bgColor: colors.black,
            },
          });
        }
        setCopy.delete(id);
      } else {
        setCopy.add(id);
      }
      setPrivacySettings(setCopy);
    },
    [privacySettings]
  );

  const onPressPrivacySettings = () => {
    setModalProperties({
      ...modalProperties,
      visible: false,
    });
    setTimeout(() => {
      privacySheetRef.current?.present();
    }, 10);
  };
  const memeViewRef = useRef<View>(null);

  /**
   * Opens a modal for a single meme. This modal shows more options for the meme.
   * The location and size of the modal are determined by the measurements of the current meme view.
   * An analytic event is also logged when this function is called.
   *
   * @param {boolean} showOptions - A flag to indicate whether or not to show options in the modal.
   */
  const openSingleMemeModal = useCallback(
    (showOptions: boolean) => {
      console.log(
        item.publishSections,
        index,
        item.ugcMemeId,
        'openSingleMemeModal'
      );
      setTimeout(() => {
        if (memeViewRef.current) {
          memeViewRef.current.measure((_, __, width, height, pageX, pageY) => {
            setModalProperties({
              coordinates: {
                x: pageX,
                y: pageY - 30,
                height,
                width,
              },
              showOptions,
              visible: true,
              meme: item,
              index,
            });
          });
        }
      }, 0);
      AnalyticsManager.logEvent({
        eventName: 'Long press for more',
        eventType: EventEnum.UGCMyMemeScreen,
        properties: { ugcMemeId: item.ugcMemeId },
      });
    },
    [index, item]
  );

  const onPressMeme = useCallback(() => {
    if (onPress) {
      onPress(item, index);
    }
  }, [index, item, onPress]);
  const onSheetDismiss = () => {
    if (privacySettings.size === 0) {
      setIsDeleteModalVisible(true);
      setPrivacySettings(new Set(item.publishSections));
      privacySheetRef.current?.present();
      return;
    }

    if (
      arraysContainSameItems(item.publishSections, Array.from(privacySettings))
    ) {
      return;
    }

    if (privacySettings.has(2) && !item.publishSections.includes(2)) {
      setIsModerationModalVisible(true);
      return;
    }

    fireToggleMutation();
  };

  const fireToggleMutation = () => {
    mutate({
      memeId: item.ugcMemeId,
      publish_sections: Array.from(privacySettings),
    });
  };

  useEffect(() => {
    if (isFirstUpload) {
      openSingleMemeModal(false);
    }
  }, [isFirstUpload, openSingleMemeModal]);

  const isFocused = useIsFocused();

  return (
    <>
      <Pressable
        ref={memeViewRef}
        disabled={disablePress}
        onLongPress={() => openSingleMemeModal(true)}
        onPress={onPressMeme}
      >
        <UgcSingleMeme index={index} item={item} />
        <Show when={isSelectable}>
          <View style={{ position: 'absolute', top: 4, right: 4 }}>
            <Checkbox
              icon={<TickIcon color={colors.white} />}
              isSelected={isSelected}
              onPress={onPressMeme}
            />
          </View>
        </Show>
      </Pressable>
      <Modal
        transparent
        visible={modalProperties?.visible ?? false ? isFocused : false}
      >
        <View style={{ flex: 1 }}>
          <MemeOptionsModal
            modalProperties={modalProperties}
            onPressPrivacySettings={onPressPrivacySettings}
            onClose={() => {
              setModalProperties((prev) => ({
                ...prev,
                visible: false,
              }));
            }}
          />
        </View>
      </Modal>
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[item.ugcMemeId]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={'deselect_both'}
        onClose={closeDeleteModal}
      />

      <Modal
        transparent
        animationType="fade"
        visible={isModerationModalVisible}
      >
        <ModerationModal
          onPressOkay={() => {
            fireToggleMutation();
            setIsModerationModalVisible(false);
          }}
        />
      </Modal>
      <BottomSheet ref={privacySheetRef} onDismiss={onSheetDismiss}>
        <MemePrivacySheet
          id={modalProperties.meme?.ugcMemeId ?? 0}
          privacySettings={privacySettings}
          scope="meme"
          onChange={onChange}
        />
      </BottomSheet>
    </>
  );
};

export default NewMemeItem;
