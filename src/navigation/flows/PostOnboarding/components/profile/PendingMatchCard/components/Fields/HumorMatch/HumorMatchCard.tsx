import { useContext, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';
import { colors } from '@foundation';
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
import { ComplimentSectionContext } from '../../CardContent/CardContent';

const POV_INFO_BG = ['#194649', '#13233B'];
// const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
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

  const onTapStackCard = () => {
    bottomSheetRef.current?.present();
  };

  const onTapCommonMeme = () => {
    bottomSheetRef.current?.present();
  };

  const section = 'POV_MEMES';
  const handleComplimentPress = useContext(ComplimentSectionContext);
  const onPressCompliment = (index: number) => {
    handleComplimentPress(section, { index });
  };

  // const viewRef = useRef<View>(null);
  // useImperativeHandle(ref, () => ({
  //   checkVisibility: () => {
  //     return new Promise((resolve) => {
  //       viewRef.current?.measureInWindow((x, y, width, height) => {
  //         const visibleTop = Math.max(0, y);
  //         const visibleBottom = Math.min(SCREEN_HEIGHT, y + height);
  //         const visibleHeight = visibleBottom - visibleTop;
  //         const visibilityRatio = visibleHeight / height;

  //         const isVisible = visibilityRatio >= 0.7;
  //         resolve(isVisible);
  //       });
  //     });
  //   },
  // }));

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
        <Show
          when={listToRender.length > 0}
          fallback={
            <View style={styles.vibeInfoViewAllCorner}>
              <LinearGradient
                colors={POV_INFO_BG}
                locations={[0, 1]}
                style={styles.emptyGradientRound}
              >
                <FastImage
                  resizeMode="cover"
                  source={require('@images/match-recommendation-screen/empty-pov.webp')}
                  style={styles.emptyStateLockImage}
                />
                <StyledText style={styles.swipeMoreMeme}>
                  Swipe more memes mindfully to see how you vibe with profiles
                </StyledText>
              </LinearGradient>
            </View>
          }
        >
          <View
            style={
              showComplimentSection
                ? styles.vibeInfoViewTopCorner
                : styles.vibeInfoViewAllCorner
            }
          >
            <LinearGradient
              colors={POV_INFO_BG}
              locations={[0, 1]}
              style={
                showComplimentSection
                  ? styles.bothVibeGradientNormal
                  : styles.bothVibeGradientRound
              }
            >
              <BothVibeGradientHeader />
              <View style={styles.stackCardsWrap}>
                <StackCardsSliderView
                  povDetails={povDetails}
                  version={version}
                  onPress={onTapStackCard}
                />
              </View>
              <Pressable onPress={onTapCommonMeme}>
                <CommonMemeStack
                  images={listToRender
                    .map((p) =>
                      p.contentType === 'image' ? p.contentUrl : p.thumbnailUrl
                    )
                    .slice(0, 3)}
                />
              </Pressable>
            </LinearGradient>
          </View>
        </Show>
        <Show when={listToRender.length > 0 && showComplimentSection}>
          <View style={styles.complimentWrap}>
            <ComplimentSection
              bgColor={colors.background.tidalGreen}
              borderRadius={12}
              section={section}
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
          selectedIndex={0}
          showComplimentSection={showComplimentSection}
          variant={variant}
          version={version}
          onClose={closePreview}
          onSnapToItem={onSnapToItem}
          onTapCompliment={onPressCompliment}
        />
      </BottomSheet>
    </>
  );
};

export default HumorMatchCard;
