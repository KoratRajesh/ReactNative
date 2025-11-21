import {
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
  TimerIcon,
} from '@components';
import { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Dimensions, Keyboard, Pressable, View } from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { useOtherUserReplyOnProfileQuery, useUserDetailsQuery } from '@hooks';
import styles from './styles';
import { POVCardInfoProps, Props } from './types';
import LottieView from 'lottie-react-native';
import { PovCardsPreview } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components';
import { ReplyOnSectionContext } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/CardContent/CardContent';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { colors } from '@foundation';

const ChatHeaderCard = ({
  humorScore,
  matchProfilePhoto,
  povDetails,
  version,
  usermatchType = 'NORMAL',
  matchName,
  hoursLeft = 0,
  showTimerInfo,
  otherUserId,
}: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    notifyOnChangeProps: ['data'],
  });
  const { data: replyOnProfileEnable } = useOtherUserReplyOnProfileQuery({
    userId: otherUserId,
  });
  const badgeSource: Source | undefined = useMemo(() => {
    switch (usermatchType) {
      case 'COMPLIMENT':
        return require('@assets/images/chat-screen/compliment-b.webp');
      case 'SUPERLIKE':
        return require('@assets/images/chat-screen/supervibe-b.webp');
      case 'POKE':
        return require('@assets/images/poke/circularPoke.webp');
      default:
        return undefined;
    }
  }, [usermatchType]);

  const infoTitle: string =
    usermatchType === 'SUPERLIKE'
      ? 'Supervibe made you connect. It’s a match!'
      : usermatchType === 'COMPLIMENT'
      ? `Compliment has worked its magic 🪄 It's a match with ${matchName}!`
      : usermatchType === 'POKE'
      ? 'Poke made you connect. It’s a match!'
      : '';

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
  }, [povDetails, version]);

  const onTapPOVCard = useCallback(() => {
    if (listToRender.length > 0) {
      if (Keyboard.isVisible()) {
        Keyboard.dismiss();
      }
      bottomSheetRef.current?.present();
    }
  }, [listToRender]);

  const getMetaData = useCallback(
    (index: number): ProfileSectionReplyMeta | undefined => {
      const item = listToRender?.[index];
      if (!item) return undefined;
      const {
        postId: id,
        contentUrl: url,
        thumbnailUrl: thumbnail_url,
        cardType: card_type,
        contentType,
        cardDetails,
        prompt,
      } = item;
      const povCompliment = { card_type };
      switch (card_type) {
        case 'common_insights':
          povCompliment['common_insights'] = {
            id,
            url,
            thumbnail_url,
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
            id,
            url,
            thumbnail_url,
            content_type: contentType ?? '',
            prompt: prompt ?? '',
            prompt_header: cardDetails?.schmoozePredicts?.promptHeader ?? '',
          };
          break;
      }
      return {
        complimentedOnAsset: { id, url, thumbnail_url },
        section: 'POV_MEMES',
        meta: { povMemes: povCompliment },
      };
    },
    [listToRender]
  );

  const handleReplyPress = useContext(ReplyOnSectionContext);
  const onTapSendReply = useCallback(
    (index: number) => {
      const meta = getMetaData(index);
      if (meta) handleReplyPress(meta);
    },
    [getMetaData, handleReplyPress]
  );

  const [currentIndex, setCurrentIndex] = useState(0);

  const closePreview = useCallback(() => {
    bottomSheetRef.current?.dismiss();
  }, []);

  return (
    <>
      <View
        style={[
          styles.wrapper,
          { height: showTimerInfo ? 270 : badgeSource ? 240 : 270 },
        ]}
      >
        <View
          style={[
            styles.matchTypeInfoCard,
            { height: showTimerInfo ? 222 : badgeSource ? 180 : 210 },
          ]}
        >
          {badgeSource ? (
            <View style={styles.matchTypeInfo}>
              <StyledText style={styles.youConnect}>{infoTitle}</StyledText>
              {showTimerInfo ? <TimeLeftInfo hoursLeft={hoursLeft} /> : null}
            </View>
          ) : (
            <View style={styles.povInfoWrap}>
              <POVCarouselCard
                currentIndex={currentIndex}
                humorScore={humorScore}
                povDetails={povDetails}
                setCurrentIndex={setCurrentIndex}
                version={version}
              />
              {showTimerInfo ? <TimeLeftInfo hoursLeft={hoursLeft} /> : null}
            </View>
          )}
          <Pressable style={styles.memeInCommon} onPress={onTapPOVCard}>
            <LottieView
              autoPlay
              hardwareAccelerationAndroid
              renderMode="HARDWARE"
              resizeMode="cover"
              source={require('@lottie/match-recommendation/memes-in-common.json')}
              style={styles.lottie}
            />
          </Pressable>
        </View>
        <View style={styles.avatarWrap}>
          <View style={styles.avatarWrapper}>
            <FastImage
              source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
              style={[styles.avatar, styles.photo1]}
            />
            <FastImage
              source={{ uri: matchProfilePhoto }}
              style={[styles.avatar, styles.photo2]}
            />
          </View>
          <Show when={badgeSource !== undefined}>
            <View style={styles.iconWrap}>
              <FastImage
                resizeMode="contain"
                source={badgeSource}
                style={styles.matchIcon}
              />
            </View>
          </Show>
        </View>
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
          matchName=""
          matchProfilePhoto={matchProfilePhoto}
          matchType="schmooze"
          povDetails={povDetails}
          selectedIndex={currentIndex}
          showComplimentSection={false}
          showReplyButton={replyOnProfileEnable}
          variant="blue"
          version={version}
          onClose={closePreview}
          onTapCompliment={() => {}}
          onTapReply={onTapSendReply}
        />
      </BottomSheet>
    </>
  );
};

const TimeLeftInfo = ({ hoursLeft }: { hoursLeft: number }) => {
  return (
    <View style={styles.timeLeftInfo}>
      <TimerIcon color={colors.typography.onyx} />
      <StyledText style={styles.timeHrInfo} variant="c1-m">
        {`Only ${hoursLeft} ${hoursLeft > 1 ? 'Hrs' : 'Hr'} left!`}
      </StyledText>
    </View>
  );
};

const POVCarouselCard = ({
  povDetails,
  version,
  humorScore,
  currentIndex,
  setCurrentIndex,
}: POVCardInfoProps) => {
  const carouselRef = useRef<ICarouselInstance>(null);

  const listToRender = useMemo(() => {
    const modifiedList = [...povDetails];
    if (version == 0) {
      modifiedList.unshift(povDetails[0]);
    }
    return modifiedList.filter((item) => item.cardType === 'schmooze_predicts');
  }, [povDetails, version]);

  const renderItem = useCallback(({ item: povItem }) => {
    return (
      <View style={styles.povItemWrap}>
        <StyledText style={styles.insightText}>{povItem.prompt}</StyledText>
      </View>
    );
  }, []);

  const headerText = useMemo(
    () => (listToRender.length > 0 ? "HERE'S HOW BOTH VIBE!" : 'VIBE MATCH!'),
    [listToRender.length]
  );

  const fallbackText = useMemo(
    () => `You both are ${humorScore}% vibe matched!`,
    [humorScore]
  );

  const aiSparkSource = useMemo(
    () => require('@assets/images/chat-screen/ai-spark.webp'),
    []
  );

  const carouselWidth = useMemo(() => Dimensions.get('screen').width - 64, []);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <FastImage source={aiSparkSource} style={styles.sparkIcon} />
        <StyledText style={styles.povHeaderText} variant="b2-m">
          {headerText}
        </StyledText>
        <FastImage source={aiSparkSource} style={styles.sparkIcon} />
      </View>
      <Show
        when={listToRender.length > 0}
        fallback={
          <View style={styles.fallbackContainer}>
            <StyledText>{fallbackText}</StyledText>
          </View>
        }
      >
        <Carousel
          ref={carouselRef}
          vertical
          autoPlay={listToRender.length > 1}
          autoPlayInterval={3000}
          data={listToRender}
          defaultIndex={currentIndex}
          enabled={false}
          height={48}
          renderItem={renderItem}
          width={carouselWidth}
          onSnapToItem={setCurrentIndex}
        />
      </Show>
    </View>
  );
};

export default ChatHeaderCard;
