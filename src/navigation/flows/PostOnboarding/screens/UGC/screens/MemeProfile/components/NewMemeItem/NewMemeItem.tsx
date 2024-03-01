import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Props } from './types';

import UgcSingleMeme from '../UgcSingleMeme';
import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import { Show, TickIcon } from '@components';
import { useFetchInitData } from '@hooks';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const NewMemeItem = ({
  item,
  index,
  onPress,
  disablePress = false,
  isSelectable = false,
  isSelected = false,
  onLongPress,
  setModalProperties,
}: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const [isViewLoaded, setIsViewLoaded] = useState(false);
  const memeViewRef = useRef<View>(null);
  const [memeCoordinates, setMemeCoordinates] = useState({
    x: 0,
    y: 0,
    height: 0,
    width: 0,
  });
  const firstTimeRef = useRef(true);

  /**
   * Opens a modal for a single meme. This modal shows more options for the meme.
   * The location and size of the modal are determined by the measurements of the current meme view.
   * An analytic event is also logged when this function is called.
   *
   * @param {boolean} showOptions - A flag to indicate whether or not to show options in the modal.
   */
  const openSingleMemeModal = useCallback(
    (showOptions: boolean) => {
      // Ensure memeViewRef is available and the view is loaded
      if (!memeViewRef.current || !isViewLoaded) {
        return;
      }
      setModalProperties({
        coordinates: memeCoordinates,
        showOptions,
        visible: true,
        meme: item,
        index,
      });

      AnalyticsManager.logEvent({
        eventName: 'Long press for more',
        eventType: EventEnum.UGCMyMemeScreen,
        properties: { ugcMemeId: item.ugcMemeId },
      });
    },
    [index, isViewLoaded, item, memeCoordinates, setModalProperties]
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
    setTimeout(() => {
      if (memeViewRef.current && isViewLoaded) {
        memeViewRef.current.measure((_, __, width, height, pageX, pageY) => {
          setMemeCoordinates({
            x: pageX,
            y: Platform.OS === 'ios' ? pageY : pageY - 35,
            height,
            width,
          });
        });
      }
    }, 200);
  }, [isViewLoaded]);

  useEffect(() => {
    if (!config?.ugcFtueShown && firstTimeRef.current) {
      setTimeout(() => {
        openSingleMemeModal(false);
        firstTimeRef.current = false;
      }, 200);
    }
  }, [config?.ugcFtueShown, openSingleMemeModal]);
  return (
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
  );
};

export default NewMemeItem;
