import { BottomSheet, BottomSheetRef, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { convertBase100ToHex } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { ImageBackground, Pressable, View } from 'react-native';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { ReplyButtonView } from '../..';
import { ComplimentSectionContext } from '../../CardContent/CardContent';
import ComplimentSection from '../../ComplimentSection';
import {
  BothVibeGradientHeader,
  CommonMemeStack,
  PercentageContainer,
  PovCardsPreview,
  StackCardsSliderView,
} from './components';
import { styles } from './styles';
import type { Props } from './types';

const POV_INFO_BG = ['#194649', '#13233B'] as const;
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
  isPokeProfile,
  showReplyButton = false,
}: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const showPreview = likeSectionButton ? false : true;
  const [currentInsight, setCurrentInsight] = useState(0);
  const listToRender = useMemo(() => {
    if (!povDetails) return [];
    const modifiedList = [...povDetails];
    if (version == 0 && povDetails.length > 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList.filter(
      (item) => item?.cardType === 'schmooze_predicts'
    );
  }, [povDetails, version]);

  const showComplimentSection =
    variant === 'green' && matchType === 'pending' && !isPokeProfile;
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const closePreview = useCallback(() => {
    bottomSheetRef.current?.dismiss();
  }, []);

  const onTapStackCard = useCallback(() => {
    if (!showPreview) return;
    if (onTapPreview) {
      onTapPreview(currentInsight);
    } else {
      bottomSheetRef.current?.present();
      setTimeout(() => {
        setIsPreviewOpen(true);
      }, 500);
    }
  }, [onTapPreview, showPreview, bottomSheetRef, currentInsight]);

  const onTapCommonMeme = useCallback(() => {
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
      bottomSheetRef.current?.present();
      setTimeout(() => {
        setIsPreviewOpen(true);
      }, 500);
    }
  }, [onTapPreview, currentInsight, bottomSheetRef, setIsPreviewOpen, variant]);

  const section = 'POV_MEMES';
  const handleComplimentPress = useContext(ComplimentSectionContext);
  const onPressCompliment = useCallback(
    (index: number) => {
      handleComplimentPress(section, { index });
    },
    [handleComplimentPress, section]
  );

  const [isCardLongPressed, setIsCardLongPressed] = useState(false);
  const onHoldCard = useCallback(() => {
    setIsCardLongPressed(true);
  }, [setIsCardLongPressed]);
  const onReleaseCard = useCallback(() => {
    setIsCardLongPressed(false);
  }, [setIsCardLongPressed]);

  const onTapLockedInsight = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2,
      eventName: 'insight locked',
      properties: {
        from: variant === 'green' ? 'PR' : 'SY',
      },
    });
  }, [variant]);

  const onTapExternalCompliment = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.POV2,
      eventName: 'compliment CTA clicked',
      properties: {
        from: variant === 'green' ? 'PR' : 'SY',
      },
    });
  }, [variant]);

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (!listToRender?.length) return undefined;
    const {
      postId,
      contentUrl,
      thumbnailUrl,
      cardType,
      contentType,
      cardDetails,
      prompt,
    } = listToRender[0];
    const povCompliment = {
      card_type: cardType,
    };
    switch (cardType) {
      case 'common_insights':
        povCompliment['common_insights'] = {
          id: postId ?? 0,
          url: contentUrl,
          thumbnail_url: thumbnailUrl ?? '',
          prompt: cardDetails?.commonInsights?.prompt ?? '',
          content_type: contentType ?? '',
        };
        break;
      case 'compatible_tags':
        povCompliment['compatible_tags'] = {
          header: cardDetails?.compatibleTags?.header ?? '',
          tags: cardDetails?.compatibleTags?.tags ?? [],
        };
        break;

      case 'schmooze_predicts':
        povCompliment['schmooze_predicts'] = {
          id: postId ?? 0,
          url: contentUrl,
          thumbnail_url: thumbnailUrl ?? '',
          content_type: contentType ?? '',
          prompt: prompt ?? '',
          prompt_header: cardDetails?.schmoozePredicts?.promptHeader ?? '',
        };
        break;
    }
    return {
      complimentedOnAsset: {
        id: postId ?? 0,
        url: contentUrl,
        thumbnailUrl: thumbnailUrl ?? '',
      },
      section: 'POV_MEMES',
      meta: {
        povMemes: povCompliment,
      },
    };
  }, [listToRender]);
  const currentSelectedPov = listToRender[currentInsight];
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
          cacheComposition
          loop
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
              showComplimentSection || showReplyButton
                ? styles.vibeInfoViewTopCorner
                : styles.vibeInfoViewAllCorner
            }
            onLongPress={onHoldCard}
            onPressIn={onHoldCard}
            onPressOut={onReleaseCard}
          >
            {currentSelectedPov.type === 'MATCH_MAKER' ? (
              <ImageBackground
                source={require('@images/common/riya-pov-bg.webp')}
                imageStyle={{
                  borderTopLeftRadius: borderRadii.md,
                  borderTopRightRadius: borderRadii.md,
                }}
                style={[
                  showComplimentSection || showReplyButton
                    ? styles.bothVibeGradientNormal
                    : styles.bothVibeGradientRound,
                  { gap: dimensions[6] },
                  { paddingBottom: dimensions[18] },
                ]}
              >
                {currentSelectedPov.type === 'MATCH_MAKER' ? (
                  <View
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FastImage
                      source={require('@images/common/riya-beta.webp')}
                      style={{ width: dimensions[6], aspectRatio: 1 }}
                    />
                    <StyledText
                      variant="b2-m"
                      style={{
                        color:
                          colors.background.white + convertBase100ToHex(36),
                        marginTop: dimensions[2],
                      }}
                    >
                      FROM RIYA
                    </StyledText>
                  </View>
                ) : (
                  <BothVibeGradientHeader />
                )}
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
              </ImageBackground>
            ) : (
              <LinearGradient
                colors={POV_INFO_BG}
                locations={[0, 1]}
                style={
                  showComplimentSection || showReplyButton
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
                        p.contentType === 'image'
                          ? p.contentUrl
                          : p.thumbnailUrl
                      )
                      .slice(0, 3)}
                    onTapCommonMeme={onTapCommonMeme}
                  />
                </Show>
              </LinearGradient>
            )}
          </Pressable>
        </Show>
        <Show
          when={listToRender.length > 0 && showComplimentSection}
          fallback={
            <Show when={showReplyButton}>
              <View style={{ paddingHorizontal: 20 }}>
                <ReplyButtonView
                  borderRadius={12}
                  meta={metaData}
                  section={section}
                  variant={variant}
                  onPress={onTapExternalCompliment}
                />
              </View>
            </Show>
          }
        >
          <View style={{ paddingHorizontal: 20 }}>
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
        onDismiss={closePreview}
        onChange={(index) => {
          if (index === -1) {
            setIsPreviewOpen(false);
          }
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
