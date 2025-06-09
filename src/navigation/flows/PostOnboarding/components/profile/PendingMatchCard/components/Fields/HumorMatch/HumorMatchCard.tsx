import { useContext, useMemo, useRef, useState } from 'react';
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
import FastImage from '@d11/react-native-fast-image';
import { ComplimentSectionContext } from '../../CardContent/CardContent';
import { AnalyticsManager, EventEnum } from '@managers';

const POV_INFO_BG = ['#194649', '#13233B'];
const HumorMatchCard = ({
  variant,
  humorScore,
  matchName,
  matchProfilePhoto,
  povDetails,
  onSnapToItem,
  // screen,
  version,
  matchType,
  isPovCardVisible,
  likeSectionButton,
  onTapPreview,
}: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const showPreview = likeSectionButton ? false : true;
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
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const closePreview = () => {
    bottomSheetRef.current?.dismiss();
    setTimeout(() => {
      setIsPreviewOpen(false);
    }, 100);
  };

  const onTapStackCard = () => {
    if (!showPreview) return;
    if (onTapPreview) {
      onTapPreview(currentInsight);
    } else {
      setTimeout(() => {
        setIsPreviewOpen(true);
      }, 350);
      bottomSheetRef.current?.present();
    }
  };

  const onTapCommonMeme = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2,
      eventName: 'insight CTA',
      properties: {
        from: variant === 'green' ? 'PR' : 'SY',
      },
    });
    if (onTapPreview) {
      onTapPreview(currentInsight);
    } else {
      setTimeout(() => {
        setIsPreviewOpen(true);
      }, 350);
      bottomSheetRef.current?.present();
    }
  };

  const section = 'POV_MEMES';
  const handleComplimentPress = useContext(ComplimentSectionContext);
  const onPressCompliment = (index: number) => {
    handleComplimentPress(section, { index });
  };
  const [currentInsight, setCurrentInsight] = useState(0);

  const [isCardLongPressed, setIsCardLongPressed] = useState(false);
  const onHoldCard = () => {
    setIsCardLongPressed(true);
  };
  const onReleaseCard = () => {
    setIsCardLongPressed(false);
  };

  const onTapLockedInsight = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2,
      eventName: 'insight locked',
      properties: {
        from: variant === 'green' ? 'PR' : 'SY',
      },
    });
  };

  const onTapExternalCompliment = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2,
      eventName: 'compliment CTA clicked',
      properties: {
        from: variant === 'green' ? 'PR' : 'SY',
      },
    });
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
        {/* <Show when={version == 2 && screen !== 'chat'}> */}
        <PercentageContainer
          humorScore={humorScore}
          isEmptyData={listToRender.length === 0}
          isPovCardVisible={isPovCardVisible}
          matchProfilePhoto={matchProfilePhoto}
          variant={variant}
        />
        {/* </Show> */}
        <Show
          when={listToRender.length > 0}
          fallback={
            <Pressable
              style={styles.vibeInfoViewAllCorner}
              onPress={onTapLockedInsight}
            >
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
            </Pressable>
          }
        >
          <Pressable
            style={
              showComplimentSection
                ? styles.vibeInfoViewTopCorner
                : styles.vibeInfoViewAllCorner
            }
            onLongPress={onHoldCard}
            onPressIn={onHoldCard}
            onPressOut={onReleaseCard}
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
              <Show when={!!likeSectionButton}>
                <View style={styles.likeThumbIconWrap}>
                  {likeSectionButton}
                </View>
              </Show>
              <View style={styles.stackCardsWrap}>
                <StackCardsSliderView
                  isCardLongPressed={isCardLongPressed}
                  isPovCardVisible={!isPreviewOpen && isPovCardVisible}
                  povDetails={povDetails}
                  setCurrentInsight={setCurrentInsight}
                  variant={variant}
                  version={version}
                  onPress={onTapStackCard}
                />
              </View>
              <Show when={showPreview}>
                <CommonMemeStack
                  images={listToRender
                    .map((p) =>
                      p.contentType === 'image' ? p.contentUrl : p.thumbnailUrl
                    )
                    .slice(0, 3)}
                  onTapCommonMeme={onTapCommonMeme}
                />
              </Show>
            </LinearGradient>
          </Pressable>
        </Show>
        <Show when={listToRender.length > 0 && showComplimentSection}>
          <View style={styles.complimentWrap}>
            <ComplimentSection
              bgColor={colors.background.tidalGreen}
              borderRadius={12}
              section={section}
              variant={variant}
              onPress={onTapExternalCompliment}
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
          selectedIndex={currentInsight}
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
