import { useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { BottomSheet, BottomSheetRef, Show } from '@components';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';
import ComplimentSection from '../../ComplimentSection';
import {
  BothVibeGradientHeader,
  CommonMemeStack,
  PercentageContainer,
  PovCardsPreview,
  StackCardsSliderView,
} from './components';
import type { Props } from './types';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';

const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  povDetails,
  onSnapToItem,
  screen,
  version,
  matchType,
}: Props) => {
  const { data: excludeComplimentOnPovCardTypes } = useFetchInitData({
    select: (data) => data.excludeComplimentOnPovCardTypes,
  });

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList;
  }, [povDetails, version]);

  const assetMap = {
    blue: {
      background: require('@images/match-recommendation-screen/humor-blue-gradient.webp'),
      vibecheckShimmer: require('@lottie/match-recommendation/vibe-check-blue.json'),
      arc: require('@images/match-recommendation-screen/blue-arc.webp'),
    },
    green: {
      background: require('@images/match-recommendation-screen/humor-green-gradient.webp'),
      vibecheckShimmer: require('@lottie/match-recommendation/vibe-check-green.json'),
      arc: require('@images/match-recommendation-screen/green-arc.webp'),
    },
  };
  const showComplimentSection = variant === 'green' && matchType === 'pending';
  const closePreview = () => {
    bottomSheetRef.current?.dismiss();
  };

  const onTapCommonMeme = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="cover"
          source={assetMap[variant].background}
          style={styles.backgroundImage}
        />
        <FastImage
          resizeMode="cover"
          source={assetMap[variant].arc}
          style={styles.arcImage}
        />
        <AnimatedLottieView
          autoPlay
          loop
          cacheComposition={false}
          source={assetMap[variant].vibecheckShimmer}
          style={styles.vibeCheckLottie}
        />
        <Show when={version == 2 && screen !== 'chat'}>
          <PercentageContainer
            humorScore={humorScore}
            matchProfilePhoto={matchProfilePhoto}
            variant={variant}
          />
        </Show>
        <View
          style={
            showComplimentSection
              ? styles.vibeInfoViewTopCorner
              : styles.vibeInfoViewAllCorner
          }
        >
          <LinearGradient
            colors={['#194649', '#13233B']}
            locations={[0, 1]}
            style={
              showComplimentSection
                ? styles.bothVibeGradientNormal
                : styles.bothVibeGradientRound
            }
          >
            <BothVibeGradientHeader />
            <View style={{ height: 100 }}>
              <StackCardsSliderView />
            </View>
            <Pressable onPress={onTapCommonMeme}>
              <CommonMemeStack
                images={listToRender
                  .filter(
                    (p) =>
                      !excludeComplimentOnPovCardTypes?.includes(p.cardType)
                  )
                  .map((p) =>
                    p.contentType === 'image' ? p.contentUrl : p.thumbnailUrl
                  )
                  .slice(0, 3)}
              />
            </Pressable>
          </LinearGradient>
        </View>
        <Show when={showComplimentSection}>
          <View style={styles.complimentWrap}>
            <ComplimentSection
              bgColor={colors.background.tidalGreen}
              borderRadius={12}
              section="POV_MEMES"
              variant={variant}
            />
          </View>
        </Show>
      </View>
      <BottomSheet
        ref={bottomSheetRef}
        enablePanDownToClose={false}
        handleComponent={() => null}
        name="PovCardsPreview"
        snapPoints={['100%']}
        animationConfigs={{
          duration: 500,
        }}
      >
        <PovCardsPreview
          humorScore={humorScore}
          matchName={matchName}
          matchProfilePhoto={matchProfilePhoto}
          matchType={matchType}
          povDetails={povDetails}
          showComplimentSection={showComplimentSection}
          variant={variant}
          version={version}
          onClose={closePreview}
          onSnapToItem={onSnapToItem}
        />
      </BottomSheet>
    </>
  );
};

export default HumorMatchCard;
