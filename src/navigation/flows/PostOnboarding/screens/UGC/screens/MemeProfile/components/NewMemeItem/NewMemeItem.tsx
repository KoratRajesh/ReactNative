import { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Props } from './types';
import { ModalProperties } from '../../types';
import { NewUgcMeme } from '@types';

import MemeOptionsModal from '../MemeOptionsModal';
import UgcSingleMeme from '../UgcSingleMeme';
import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { BottomSheet, BottomSheetRef, Show, TickIcon } from '@components';
import { colors } from '@foundation';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';
import { useTogglePublishSectionMutation } from '@hooks';
import { useToggleUgcSections } from '../../../../utils';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';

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
}: Props) => {
  //   const [isMediaLoading, setIsMediaLoading] = useState(false);
  const privacySheetRef = useRef<BottomSheetRef>(null);
  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set(item.publishSections)
  );

  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);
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
      if (privacySettings.has(id)) {
        if (privacySettings.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            props: {
              text1: `Select at least one to continue`,
              bgColor: colors.black,
            },
          });
        }
        privacySettings.delete(id);
      } else {
        privacySettings.add(id);
      }
      setPrivacySettings(privacySettings);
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

  const openSingleMemeModal = useCallback(
    (meme: NewUgcMeme) => {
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
              showOptions: true,
              visible: true,
              meme,
              index,
            });
          });
        }
      }, 0);
      AnalyticsManager.logEvent({
        eventName: 'Long press for more',
        eventType: EventEnum.UGCMyMemeScreen,
        properties: { ugcMemeId: meme.ugcMemeId },
      });
    },
    [index]
  );

  const onPressMeme = useCallback(() => {
    if (onPress) {
      onPress(item, index);
    }
  }, [index, item, onPress]);
  const onSheetDismiss = () => {
    if (privacySettings.size === 0) {
      // onDeletePress('deselect_both');
      setPrivacySettings(new Set(modalProperties.meme?.publishSections || []));
      privacySheetRef.current?.present();
      return;
    }
    const updatedState = new Set(privacySettings);

    mutate({
      memeId: modalProperties.meme?.ugcMemeId ?? 0,
      publish_sections: Array.from(updatedState),
    });
  };

  return (
    <>
      <Pressable
        ref={memeViewRef}
        disabled={disablePress}
        onLongPress={() => openSingleMemeModal(item)}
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
      <Modal transparent visible={modalProperties?.visible ?? false}>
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
