import { useMemo, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import { ICarouselInstance } from 'react-native-reanimated-carousel';

// import { AnalyticsManager, EventEnum } from '@managers';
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
import { MediaListModal } from '../../../../ImageListModal';
import { styles } from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  povDetails,
  // matchID,
  onSnapToItem,
  screen,
  version,
  matchType,
}: Props) => {
  const { data: excludeComplimentOnPovCardTypes } = useFetchInitData({
    select: (data) => data.excludeComplimentOnPovCardTypes,
  });

  const [changeIndex, setChangeIndex] = useState(false);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList;
  }, [povDetails, version]);

  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const imageHeight = (imageWidth * 4) / 3;

  const { isModalOpen, initialVisibleIndex, closeModal, openModal } =
    useModalDisclosure();

  const ref = useRef<ICarouselInstance>(null);

  const showComplimentSection = variant === 'green' && matchType === 'pending';

  const onPressNext = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MatchRecCard,
    //   eventName: 'Tap on X-Factor',
    //   properties: {
    //     otherUserId: matchID,
    //     index: index + 1,
    //     screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
    //   },
    // });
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

  const onIndexChange = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV,
      eventName: 'Scrolled',
      properties: {
        index: index + 1,
        mode: 'Full screen',
        card_type:
          listToRender[index + 1].cardType === 'schmooze_predicts'
            ? 'Schmooze Predicts'
            : 'Common meme',
        matchrec_type:
          matchType === 'pending'
            ? 'U1 Pending'
            : variant === 'green'
            ? 'U1 SY'
            : 'U2 SY',
      },
    });
  };

  const snapToItem = (index: number) => {
    if (onSnapToItem) onSnapToItem(index);
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV,
      eventName: 'Scrolled',
      properties: {
        index: index,
        mode: 'Regular',
        card_type:
          index === 0
            ? 'Top categories'
            : listToRender[index].cardType === 'schmooze_predicts'
            ? 'Schmooze Predicts'
            : 'Common meme',
        matchrec_type:
          matchType === 'pending'
            ? 'U1 Pending'
            : variant === 'green'
            ? 'U1 SY'
            : 'U2 SY',
      },
    });
  };
  const showModal = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV,
      eventName: 'Full screen',
      properties: {
        index: index,
        card_type:
          index === 0
            ? 'Top categories'
            : listToRender[index].cardType === 'schmooze_predicts'
            ? 'Schmooze Predicts'
            : 'Common meme',
        matchrec_type:
          matchType === 'pending'
            ? 'U1 Pending'
            : variant === 'green'
            ? 'U1 SY'
            : 'U2 SY',
      },
    });
    const filteredList = listToRender.filter(
      (p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType)
    );
    const dynamicIndex = filteredList.findIndex(
      (item) => item.contentUrl === listToRender[index].contentUrl
    );
    setChangeIndex((prev) => {
      return !prev;
    });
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
            showTapLottie={showTapLottie}
            variant={variant}
            onPressNext={() => onPressNext()}
            onPressPrev={onPressPrev}
          />
        ) : (
          <PovMemeCard
            matchProfilePhoto={matchProfilePhoto}
            povItem={item}
            showModal={() => showModal(index)}
            variant={variant}
            version={version}
            onPressNext={() => onPressNext()}
            onPressPrev={onPressPrev}
          />
        );
      } else if (version === 2) {
        return item.cardType === 'compatible_tags' ? (
          <FirstCard
            cardDetails={item.cardDetails}
            version={version}
            onPressNext={() => onPressNext()}
            onPressPrev={onPressPrev}
          />
        ) : (
          <PovMemeCard
            matchProfilePhoto={matchProfilePhoto}
            povItem={item}
            showModal={() => showModal(index)}
            variant={variant}
            version={version}
            onPressNext={() => onPressNext()}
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
          styles={[
            styles.wrapper,
            !showComplimentSection ? styles.blueVariantBorder : null,
          ]}
          onSnapToItem={snapToItem}
          onScrollStart={() => {
            setShowTapLottie(false);
          }}
        />
        <Show when={showComplimentSection}>
          <ComplimentSection
            borderRadius={12}
            section="POV_MEMES"
            variant={variant}
          />
        </Show>
      </View>
      <MediaListModal
        changeIndex={changeIndex}
        isVisible={isModalOpen}
        title={''}
        visibleTileIndex={initialVisibleIndex}
        imageList={listToRender
          .filter((p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType))
          .map((p) => ({
            uri: p.contentUrl,
            contentBlurhash: p.contentBlurhash,
          }))}
        onClose={closeModal}
        onIndexChange={onIndexChange}
      />
    </>
  );
};

export default HumorMatchCard;
