import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Props } from './types';
import { ModalProperties } from '../../types';

import MemeOptionsModal from '../MemeOptionsModal';
import UgcSingleMeme from '../UgcSingleMeme';
import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { Show, TickIcon } from '@components';
import { useFetchInitData } from '@hooks';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { useIsFocused } from '@react-navigation/native';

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
  onLongPress,
  onPressPrivacy,
}: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const [modalProperties, setModalProperties] =
    useState<ModalProperties>(initialModalData);
  const [isViewLoaded, setIsViewLoaded] = useState(false);

  const onPressPrivacySettings = () => {
    setModalProperties({
      ...modalProperties,
      visible: false,
    });
    onPressPrivacy();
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
      setTimeout(() => {
        if (memeViewRef.current && isViewLoaded) {
          memeViewRef.current.measure((_, __, width, height, pageX, pageY) => {
            setModalProperties({
              coordinates: {
                x: pageX,
                y: pageY,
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
    [index, isViewLoaded, item]
  );

  const onPressMeme = useCallback(() => {
    if (onPress) {
      onPress(item, index);
    }
  }, [index, item, onPress]);
  const onLongPressMeme = useCallback(() => {
    openSingleMemeModal(true);
    setTimeout(() => {
      if (onLongPress) {
        onLongPress(item, index);
      }
    }, 0);
  }, [index, item, onLongPress, openSingleMemeModal]);
  useEffect(() => {
    if (!config?.ugcFtueShown) {
      setTimeout(() => {
        openSingleMemeModal(false);
      }, 100);
    }
  }, [config?.ugcFtueShown, openSingleMemeModal]);

  const isFocused = useIsFocused();

  return (
    <>
      <Pressable
        ref={memeViewRef}
        collapsable={false}
        disabled={disablePress}
        onLayout={() => setIsViewLoaded(true)}
        onLongPress={onLongPressMeme}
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
    </>
  );
};

export default NewMemeItem;
