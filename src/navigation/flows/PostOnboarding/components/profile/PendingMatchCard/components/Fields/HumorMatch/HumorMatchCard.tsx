import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, View } from 'react-native';
import { ICarouselInstance } from 'react-native-reanimated-carousel';

import { AnalyticsManager, EventEnum } from '@managers';
import { DynamicCarousel, Show } from '@components';
import { dimensions } from '@foundation';
import { useFetchInitData, useModalDisclosure } from '@hooks';

import ComplimentSection from '../../ComplimentSection';
import {
  FirstCard,
  OldFirstCard,
  PercentageContainer,
  PovMemeCard,
} from './components';
import type { Props } from './types';
import { ImageListTempModal } from '../../../../ImageListModal';

const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  povDetails,
  matchID,
  setShowRive,
  showRive,
  povAnimationComplete,
  onSnapToItem,
  screen,
  version,
}: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { data: excludeComplimentOnPovCardTypes } = useFetchInitData({
    select: (data) => data.excludeComplimentOnPovCardTypes,
  });

  const opacityValue = useMemo(() => new Animated.Value(0.6), []);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList;
  }, [povDetails, version]);

  const onAnimationStart = useCallback(() => {
    Animated.timing(opacityValue, {
      toValue: 0,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  }, [opacityValue]);

  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const imageHeight = (imageWidth * 4) / 3;

  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const ref = useRef<ICarouselInstance>(null);

  const onPressNext = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Tap on X-Factor',
      properties: {
        otherUserId: matchID,
        index: index + 1,
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      },
    });
    ref.current?.scrollTo({ count: 1, animated: true });
    setTimeout(() => {
      setShowTapLottie(false);
    }, 200);
  };
  const onPressPrev = () => {
    ref.current?.scrollTo({ count: -1, animated: true });
    setTimeout(() => {
      setShowTapLottie(false);
    }, 200);
  };

  const [showTapLottie, setShowTapLottie] = useState(false);

  const [showVideo, setShowVideo] = useState(false);

  const [showContent, setShowContent] = useState(true);

  //TODO add recycling key
  const updatePlaybackProgress = useCallback(() => {
    setTimeout(() => {
      // hideVideo();
      setShowVideo(false);
      // onContentAnimationStart();
      setShowContent(true);
      setShowTapLottie(true);
    }, 5500);

    setTimeout(() => {
      if (setShowRive) setShowRive(false);
    }, 5400);

    setTimeout(() => {
      onAnimationStart();
    }, 3000);
    setTimeout(() => {
      if (povAnimationComplete) povAnimationComplete();
    }, 6000);
  }, [onAnimationStart, povAnimationComplete, setShowRive]);
  useEffect(() => {
    if (screen && screen == 'chat') {
      setShowContent(true);
    } else if (config && !config.ufoLaunched) {
      setShowContent(false);
    }
  }, [config, screen]);

  useEffect(() => {
    if (showRive) {
      setShowVideo(true);
      updatePlaybackProgress();
    }
  }, [showRive, updatePlaybackProgress]);
  const snapToItem = (index: number) => {
    if (onSnapToItem) onSnapToItem(index);
  };
  const showModal = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Expand X-Factor',
      properties: {
        otherUserId: matchID,
        index: index + 1,
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      },
    });
    const filteredList = listToRender.filter(
      (p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType)
    );
    const dynamicIndex = filteredList.findIndex(
      (item) => item.contentUrl === listToRender[index].contentUrl
    );
    openModal(version == 0 ? index - 1 : dynamicIndex);
  };
  const renderItem = ({ item, index }) => {
    const renderCard = () => {
      if (version === 0) {
        return index === 0 ? (
          <OldFirstCard
            humorScore={humorScore}
            matchName={matchName}
            matchProfilePhoto={matchProfilePhoto}
            opacityValue={opacityValue}
            showContent={showContent}
            showRive={showRive}
            showTapLottie={showTapLottie}
            showVideo={showVideo}
            variant={variant}
            onPressNext={() => onPressNext(index)}
            onPressPrev={onPressPrev}
          />
        ) : (
          <PovMemeCard
            matchProfilePhoto={matchProfilePhoto}
            povItem={item}
            showModal={() => showModal(index)}
            variant={variant}
            version={version}
            onPressNext={() => onPressNext(index)}
            onPressPrev={onPressPrev}
          />
        );
      } else if (version === 2) {
        return item.cardType === 'compatible_tags' ? (
          <FirstCard
            cardDetails={item.cardDetails}
            opacityValue={opacityValue}
            showContent={showContent}
            showRive={showRive}
            showVideo={showVideo}
            variant={variant}
            version={version}
            onPressNext={() => onPressNext(index)}
            onPressPrev={onPressPrev}
          />
        ) : (
          <PovMemeCard
            matchProfilePhoto={matchProfilePhoto}
            povItem={item}
            showModal={() => showModal(index)}
            variant={variant}
            version={version}
            onPressNext={() => onPressNext(index)}
            onPressPrev={onPressPrev}
          />
        );
      }

      // Handle other versions if needed

      return null; // Default case or handle other versions
    };

    const itemToRender = renderCard();

    return <View style={{ flex: 1 }}>{itemToRender}</View>;
  };

  return (
    <>
      <View>
        <Show when={version == 2 && screen !== 'chat'}>
          <PercentageContainer
            humorScore={humorScore}
            matchProfilePhoto={matchProfilePhoto}
            variant={variant}
          />
        </Show>

        <DynamicCarousel
          ref={ref}
          loop
          data={listToRender} // change it to original data
          imageHeight={imageHeight}
          imageWidth={imageWidth}
          renderItem={renderItem}
          styles={{
            width: '100%',
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            borderBottomLeftRadius: variant == 'blue' ? 12 : 0,
            borderBottomRightRadius: variant == 'blue' ? 12 : 0,
          }}
          onSnapToItem={snapToItem}
          onScrollStart={() => {
            setShowTapLottie(false);
          }}
        />
        <Show when={variant == 'green'}>
          <View style={{ marginTop: 2 }}>
            <ComplimentSection
              borderRadius={12}
              section="POV_MEMES"
              variant={variant}
            />
          </View>
        </Show>
      </View>
      <ImageListTempModal
        isVisible={isModalOpen}
        title={''}
        visibleTileIndex={initialVisibleIndex}
        imageList={listToRender
          .filter((p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType))
          .map((p) => p.contentUrl)}
        onClose={closeModal}
      />
    </>
  );
};

export default HumorMatchCard;
