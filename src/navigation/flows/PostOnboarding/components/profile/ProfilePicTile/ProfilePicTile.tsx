import { AnalyticsManager, EventEnum } from '@managers';
import {
  AnimatedModal,
  BottomSheet,
  BottomSheetRef,
  // MatchMakerIcon,
  Show,
  StyledText,
  Tooltip,
  UptrendIcon,
} from '@components';
import type { MatchRecToolTipProps, Props } from './types';
import { Pressable, StyleSheet, View } from 'react-native';
import { ReactElement, useMemo, useReducer, useRef, useState } from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors, dimensions } from '@foundation';
import { useAppAssets, useFetchInitData } from '@hooks';

import AnimatedLottieView from 'lottie-react-native';
import { Blurhash } from 'react-native-blurhash';
import {
  ComplimentSection,
  ReplyButtonView,
} from '../PendingMatchCard/components';
import FastImage from '@d11/react-native-fast-image';
import { InfoBottomSheet } from '@navigation/flows/PostOnboarding/screens/InviteYourCrush/screens/CrushList/components';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
// import { MatchMakerInfoSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/SchmoozedYouMatches/components';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 1)',
] as const;

const ActiveTag = ({ title }: { title: string }) => {
  return (
    <View style={styles.activeTag}>
      <View style={styles.activeIndicator}>
        <View style={styles.activeIndicatorDot} />
      </View>
      <StyledText style={styles.activeText} variant="b2-m">
        {title}
      </StyledText>
    </View>
  );
};

const ProfilePicTile = ({
  children,
  crushDetails,
  crushFlow,
  isSuperLiked,
  matchType,
  mediaDetails,
  name,
  onPressPhoto,
  openUgcSheet,
  showUGCBadge,
  variant,
  compliment,
  onPressMatchRec,
  likeSectionButton,
  activityStatus,
  isPokeProfile = false,
  pokeNote,
  isPopularProfile,
  onPressPopularTag,
  // isOracleMatch = false,
  // onPressMatchMakerInfo,
  showReplyButton = false,
}: Props) => {
  const [isImageLoaded, markImageAsLoaded] = useReducer(() => true, false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const visibleGradient = gradientColors;

  const crushSheetRef = useRef<BottomSheetRef>(null);
  const invitedCrushSheetRef = useRef<BottomSheetRef>(null);

  const gradientBorderStyles = {
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
  };

  const { data: showPositiveReactionNudge } = useFetchInitData({
    select: (data) => data.showPositiveReactionNudge,
  });

  const onPress = () => {
    if (onPressPhoto) {
      onPressPhoto();
    } else {
      setIsModalVisible(true);
    }
  };

  const { data: ugcBadge } = useAppAssets({
    select: (data) => data.other['ugc-fc-badge'],
  });

  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const showMatchRecNudge = useMemo(() => {
    if (compliment || pokeNote) return false;
    const isU1MatchRec = matchType === 'schmooze';

    return Boolean(isU1MatchRec && showPositiveReactionNudge);
  }, [compliment, matchType, pokeNote, showPositiveReactionNudge]);

  const pressMatchRec = () => {
    if (onPressMatchRec) {
      onPressMatchRec();
    }
    AnalyticsManager.logEvent({
      eventName: 'Match rec nudge click',
      eventType: EventEnum.MatchRecCard,
    });
  };

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    const { url, photoId, caption } = mediaDetails;
    return {
      complimentedOnAsset: {
        id: photoId ?? 0,
        url,
      },
      section: 'PHOTO_DUMP',
      meta: {
        photoDump: {
          id: photoId ?? 0,
          url,
          caption,
        },
      },
    };
  }, [mediaDetails]);

  // const matchMakerInfoSheetRef = useRef<BottomSheetRef>(null);
  // const onMatchMakerInfoPress = () => {
  //    AnalyticsManager.logEvent({
  //     eventType: EventEnum.MatchRecCard,
  //     eventName: 'Tag Clicked',
  //     properties: {
  //       tag: 'Matchmaker',
  //     },
  //   });
  //   matchMakerInfoSheetRef.current?.present();
  // };

  // const onPressMatchMaker = (type: 'about_me' | 'ideal_match' | 'profile') => {
  //   matchMakerInfoSheetRef.current?.dismiss();
  //   onPressMatchMakerInfo?.(type);
  // };

  const caption = mediaDetails.caption;
  return (
    <View>
      <Show when={!!caption}>
        <View
          style={[
            styles.captionView,
            { borderWidth: variant === 'green' ? 1.2 : 0 },
          ]}
        >
          <StyledText style={{ color: colors.typography.onyx }}>
            {caption}
          </StyledText>
        </View>
      </Show>
      <View
        style={[
          styles.wrapper,
          {
            marginBottom: isSuperLiked || showMatchRecNudge ? 36 : 0,
            marginTop: caption ? -28 : 0,
          },
        ]}
      >
        <Show when={showUGCBadge}>
          <Pressable style={styles.ugcBadge} onPress={openUgcSheet}>
            <FastImage
              resizeMode="contain"
              source={{ uri: ugcBadge }}
              style={styles.ugcBadgeImage}
            />
          </Pressable>
        </Show>
        <Pressable
          style={[
            styles.image,
            {
              borderRadius: 20,
              overflow: 'hidden',
              backgroundColor:
                variant === 'blue'
                  ? colors.primary.blueShadesBlue_11
                  : colors.greenShades.matchRecCard,
            },
          ]}
          onPress={onPress}
        >
          <Blurhash
            blurhash={mediaDetails.blurHash}
            style={StyleSheet.absoluteFillObject}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: mediaDetails.url }}
            style={{ flex: 1 }}
            onLoad={markImageAsLoaded}
          />
        </Pressable>
        <Show when={!isImageLoaded}>
          <View style={[styles.image, styles.imageFallback]} />
        </Show>
        <LinearGradient
          colors={visibleGradient}
          style={[
            styles.gradient,
            showComplimentSection || showReplyButton
              ? null
              : gradientBorderStyles,
          ]}
        >
          <Show
            when={
              crushFlow ? crushDetails?.inviteUserType === 'INVITER' : false
            }
          >
            <Pressable onPress={() => crushSheetRef.current?.present()}>
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/crushTooltip.webp')}
                style={styles.crushTooltipImage}
              />
            </Pressable>
          </Show>
          <Show
            when={
              crushFlow ? crushDetails?.inviteUserType === 'INVITEE' : false
            }
          >
            <Pressable onPress={() => invitedCrushSheetRef.current?.present()}>
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/yourCrushTooltip.webp')}
                style={styles.yourCrushTooltipImage}
              />
            </Pressable>
          </Show>
          {children}
        </LinearGradient>
        {/* <Show when={isOracleMatch}>
          <Pressable
            style={styles.matchMakerTag}
            onPress={onMatchMakerInfoPress}
          >
            <MatchMakerIcon size={14} />
            <StyledText style={styles.matchMakerTagText} variant="c1-m">
              Matchmaker
            </StyledText>
          </Pressable>
        </Show> */}
        <Show when={!!activityStatus && !isPopularProfile}>
          <ActiveTag title={activityStatus ?? ''} />
        </Show>
        <Show when={!!likeSectionButton}>
          <View style={styles.likeThumbIconWrap}>{likeSectionButton}</View>
        </Show>
      </View>
      <Show when={showMatchRecNudge}>
        <Pressable
          style={styles.matchRecToolTipWrapper}
          onPress={pressMatchRec}
        >
          <MatchRecToolTip
            isSuperLiked={isSuperLiked}
            text={
              isSuperLiked
                ? `${name} supervibed you!`
                : `${name} Schmoozed you!`
            }
          />
        </Pressable>
      </Show>
      <Show when={isPopularProfile}>
        <PopularTag variant={variant} onPress={onPressPopularTag} />
      </Show>
      <Show
        when={showComplimentSection}
        fallback={
          <Show when={showReplyButton}>
            <ReplyButtonView
              borderRadius={dimensions[5]}
              meta={metaData}
              section="PHOTO_DUMP"
              variant={variant}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={dimensions[5]}
          meta={{ index: 0 }}
          section="PHOTO_DUMP"
          variant={variant}
        />
      </Show>
      <Show when={isModalVisible}>
        <AnimatedModal
          caption={caption}
          imageRatio={3 / 4}
          showBlur={false}
          uri={mediaDetails.url}
          onClose={() => setIsModalVisible(false)}
        />
      </Show>

      <BottomSheet ref={crushSheetRef}>
        <View style={styles.crushSheet}>
          <FastImage
            source={{ uri: mediaDetails.url }}
            style={{
              height: 120,
              aspectRatio: 1,
              borderRadius: 60,
              marginBottom: 12,
            }}
          />
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            {`${name} invited you as their crush!`}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
            }}
          >
            If you schmooze them it will be a match
          </StyledText>
        </View>
      </BottomSheet>
      <BottomSheet ref={invitedCrushSheetRef}>
        <InfoBottomSheet
          data={{
            chatroomId: '',
            crushDetails: crushDetails
              ? {
                  description: crushDetails.description,
                  invitedDateMsg: crushDetails.invitedDateMsg,
                  name: crushDetails.inviteeName,
                  providerMeta: crushDetails.inviteeProviderMeta,
                }
              : {
                  description: '',
                  invitedDateMsg: '',
                  name: '',
                  providerMeta: '',
                },
            name: name,
            profilePhoto: mediaDetails.url,
            state: 'INVITE_SENT',
          }}
        />
      </BottomSheet>
      {/* <BottomSheet ref={matchMakerInfoSheetRef}>
        <MatchMakerInfoSheet
          from="Match Card - Tag"
          onPress={onPressMatchMaker}
        />
      </BottomSheet> */}
    </View>
  );
};

export default ProfilePicTile;

const MatchRecToolTip = ({ isSuperLiked, text }: MatchRecToolTipProps) => {
  const renderedIcon: ReactElement = useMemo(() => {
    if (isSuperLiked) {
      return <FastImage source={require('@images/common/YellowStar.webp')} />;
    } else {
      return (
        <AnimatedLottieView
          autoPlay
          loop
          source={require('@assets/lottie/match-recommendation/sy-nudge.json')}
          speed={0.65}
          style={styles.matchRecToolTip}
        />
      );
    }
  }, [isSuperLiked]);
  return (
    <Tooltip
      colorScheme={isSuperLiked ? 'supervibeGreen' : 'syGreen'}
      headingIcon={renderedIcon}
      label={text}
      tipPosition="up"
      tipSize={6}
    />
  );
};

export const PopularTag = ({
  variant,
  isPopularShow = true,
  onPress,
  title = 'Popular',
  size = 'lg',
  isHideIcon = false,
}: {
  title?: string;
  variant: 'blue' | 'green';
  isPopularShow?: boolean;
  onPress?: () => void;
  size?: 'sm' | 'lg';
  isHideIcon?: boolean;
}) => {
  const badgeColor =
    variant === 'blue'
      ? colors.background.arcticBlue
      : colors.background.tidalGreen;

  return (
    <Pressable style={styles.popularBadgeWrap} onPress={onPress}>
      <Arc badgeColor={badgeColor} />
      <View>
        <View style={[styles.popularBadge, { backgroundColor: badgeColor }]}>
          <View style={styles.popularBadgeInside}>
            <Show when={!isHideIcon}>
              <UptrendIcon
                color={colors.background.tidalGreen}
                size={16}
                strokeWidth={2}
              />
            </Show>
            <Show when={isPopularShow}>
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant={size === 'lg' ? 'b2-m' : 'c1-m'}
              >
                {title}
              </StyledText>
            </Show>
          </View>
        </View>
        <View style={{ alignSelf: 'flex-end' }}>
          <Arc badgeColor={badgeColor} />
        </View>
      </View>
    </Pressable>
  );
};

const Arc = ({ badgeColor }: { badgeColor: string }) => (
  <Svg height={14} width={14}>
    <Path
      fill={badgeColor}
      d={`
          M 14 0
          H 0
          V 0
          A 14 14 0 0 1 14 14
          Z
        `}
    />
  </Svg>
);
