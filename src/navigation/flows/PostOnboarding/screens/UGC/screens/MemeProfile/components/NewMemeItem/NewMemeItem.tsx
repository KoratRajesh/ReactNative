import { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Props } from './types';
import { ModalProperties } from '../../types';
import { UgcMeme } from '@types';

import MemeOptionsModal from '../MemeOptionsModal';
import UgcSingleMeme from '../UgcSingleMeme';
import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { BottomSheet, BottomSheetRef, Show, TickIcon } from '@components';
import { colors } from '@foundation';
import MemePrivacySheet from '../../../MemeTagging/components/MemePrivacySheet';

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
    new Set()
  );
  const onChange = useCallback(
    (id: number) => {
      if (privacySettings.has(id)) {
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

  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);
  const memeViewRef = useRef<View>(null);

  const openSingleMemeModal = useCallback(
    (meme: UgcMeme) => {
      setTimeout(() => {
        if (memeViewRef.current) {
          memeViewRef.current.measure((_, __, width, height, pageX, pageY) => {
            setModalProperties({
              coordinates: {
                x: pageX,
                y: pageY,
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
    },
    [index]
  );

  const onPressMeme = useCallback(() => {
    if (onPress) {
      onPress(item, index);
    }
  }, [index, item, onPress]);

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
              onPress={() => console.log('test')}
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

      <BottomSheet
        ref={privacySheetRef}
        enablePanDownToClose={privacySettings.size > 0}
        pressBehaviour={privacySettings.size > 0 ? 'close' : 'none'}
      >
        <MemePrivacySheet
          privacySettings={privacySettings}
          scope="meme"
          onChange={onChange}
        />
      </BottomSheet>
    </>
  );
};

export default NewMemeItem;
