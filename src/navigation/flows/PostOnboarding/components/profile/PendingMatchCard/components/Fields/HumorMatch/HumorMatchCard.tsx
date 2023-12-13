import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, View } from 'react-native';
import { ICarouselInstance } from 'react-native-reanimated-carousel';

import { AnalyticsManager, EventEnum } from '@managers';
import { DynamicCarousel, Show } from '@components';
import { dimensions } from '@foundation';
import { useFetchInitData, useModalDisclosure } from '@hooks';

import ImageListModal from '../../../../ImageListModal/ImageListModal';
import ComplimentSection from '../../ComplimentSection';
import {
  FirstCard,
  MemeCard,
  OldFirstCard,
  PercentageContainer,
} from './components';
import type { Props } from './types';

// const memeArray = [
//   {
//     postId: 38261,
//     contentUrl:
//       'https://res.cloudinary.com/schmooze/image/upload/Memes/de92d991-3b69-4953-92ff-fd5446872b3e.jpeg',
//     prompt: 'Another prompt',
//     tagId: 65101,
//     humorMatchPercentage: 85.23,

//     cardType: 'compatible_tags',
//     contentType: 'video',
//     meta: {
//       compatibleTags: {
//         compatibilityHeader: 'Another compatibility header',
//         compatibleTags: ['Tag one 1', 'Tag two 2', 'Tag three 3'],
//       },
//     },
//   },
//   {
//     // Repeat the structure with different card_type for the next element
//     postId: 38262,
//     contentUrl:
//       'https://res.cloudinary.com/schmooze/image/upload/Memes/de92d991-3b69-4953-92ff-fd5446872b3e.jpeg',
//     prompt: 'Yet another prompt',
//     tagId: 65102,
//     humorMatchPercentage: 72.45,

//     cardType: 'common_insights',
//     contentType: 'image',
//     meta: {
//       commonInsights: {
//         prompt: 'You both related to this',
//       },
//     },
//   },
//   {
//     // Repeat the structure with different card_type for the last element
//     postId: 38263,
//     contentUrl:
//       'https://res.cloudinary.com/schmooze/image/upload/Memes/de92d991-3b69-4953-92ff-fd5446872b3e.jpeg',
//     prompt: 'Final prompt',
//     tagId: 65103,
//     humorMatchPercentage: 91.78,

//     cardType: 'schmooze_predicts',
//     contentType: 'video',
//     meta: {
//       schmoozePredicts: {
//         header: 'Final schmooze_predicts',
//         prompt: 'Final prediction',
//       },
//     },
//   },
// ];

const oldFlow = false;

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
}: Props) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const opacityValue = useMemo(() => new Animated.Value(0.6), []);
  const [currentIndex, setCurrentIndex] = useState(0);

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
      setShowRive(false);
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
    setCurrentIndex(index);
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
    openModal(index - 1);
  };
  const renderItem = ({ item, index }) => {
    return (
      <View style={{ flex: 1 }}>
        {index == 0 ? (
          <Show
            when={!oldFlow}
            fallback={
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
            }
          >
            <FirstCard
              meta={item.meta}
              opacityValue={opacityValue}
              showContent={showContent}
              showRive={showRive}
              showVideo={showVideo}
              variant={variant}
              onPressNext={() => onPressNext(0)}
              onPressPrev={onPressPrev}
            />
          </Show>
        ) : (
          <MemeCard
            matchProfilePhoto={matchProfilePhoto}
            oldFlow={oldFlow}
            povItem={item}
            shouldPlayVideo={currentIndex === index && !isModalOpen}
            showModal={() => showModal(index)}
            variant={variant}
            onPressNext={() => onPressNext(index)}
            onPressPrev={onPressPrev}
          />
        )}
      </View>
    );
  };

  return (
    <>
      <View>
        <Show when={!oldFlow}>
          <PercentageContainer
            humorScore={humorScore}
            matchProfilePhoto={matchProfilePhoto}
            variant={variant}
          />
        </Show>

        <DynamicCarousel
          ref={ref}
          loop
          data={povDetails} // change it to original data
          imageHeight={imageHeight}
          imageWidth={imageWidth}
          renderItem={renderItem}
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
      <ImageListModal
        imageList={povDetails.slice(1).map((p) => p.contentUrl)}
        isVisible={isModalOpen}
        title={''}
        visibleTileIndex={initialVisibleIndex}
        onClose={closeModal}
      />
    </>
  );
};

export default HumorMatchCard;
