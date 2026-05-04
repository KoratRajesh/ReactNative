import { memo, useRef, useCallback } from 'react';
import { ArrowIcon, LikeIcon, StyledText, UnlikeIcon } from '@components';
import { colors } from '@foundation';
import { MemeInsight } from '@api/v2/meme-insights/types';
import ViewShot, { captureRef } from 'react-native-view-shot';
import PersonalityInsightsMainCard from '../../../../MemePersonalityInsights/components/PersonalityInsightsMainCard';
import { StyleSheet, View, Pressable, Platform } from 'react-native';
import { ShareMethodArgs } from '@hooks/memeData/useShareMemeMutation/utils/shareToPlatform/types';
import {
  openNativeShareSheet,
  shareToInstagramStory,
  shareToWhatsapp,
} from '@hooks/memeData/useShareMemeMutation/utils';
import { DmMessageCardView } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/ReferralBottomSheet/ReferralBottomSheet';
import { useFetchMyProfileMemeInsightsQuery } from '@hooks';

interface Props {
  insight?: MemeInsight | null;
  onPressAddToProfile: () => void;
  onPressLike?: (insight: MemeInsight) => void;
  onPressUnlike?: (insight: MemeInsight) => void;
}

const MatchMakerShareContent = ({
  insight,
  onPressAddToProfile,
  onPressLike,
  onPressUnlike,
}: Props) => {
  const shareInsightRef = useRef<ViewShot>(null);
  const isRelatable = insight?.status === 'RELATABLE';
  const isNotRelatable = insight?.status === 'NOT_RELATABLE';
  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const isAddedInProfile = myInsights.some((pi) => pi.id === insight?.id);

  const captureAndShare = useCallback(
    async (platform: 'stories' | 'whatsapp' | 'more') => {
      try {
        let shareArgs: ShareMethodArgs;

        if (insight?.shareUrl) {
          shareArgs = {
            url: insight.shareUrl,
            shareUrl: insight.shareUrl,
            type: 'image' as const,
            message: 'Check out my Schmooze personality!',
          };
        } else {
          const uri = await captureRef(shareInsightRef, {
            format: 'png',
            quality: 0.9,
            result: 'tmpfile',
            ...(Platform.OS === 'android' && { pixelRatio: 2 }),
          });

          shareArgs = {
            url: uri,
            type: 'image' as const,
            isLocal: true,
            message: 'Check out my Schmooze personality!',
          };
        }

        if (platform === 'stories') {
          await shareToInstagramStory(shareArgs);
        } else if (platform === 'whatsapp') {
          await shareToWhatsapp(shareArgs);
        } else if (platform === 'more') {
          await openNativeShareSheet(shareArgs);
        }
      } catch (error) {
        console.error('Capture or Share failed:', error);
      }
    },
    [insight]
  );

  const title = isRelatable && !isAddedInProfile ? 'You related!' : 'Share';

  const onTasteLikeIt = useCallback(() => {
    if (!insight) return;
    onPressLike?.(insight);
  }, [onPressLike, insight]);

  const onTasteNotLikeIt = useCallback(() => {
    if (!insight) return;
    onPressUnlike?.(insight);
  }, [onPressUnlike, insight]);

  if (!insight) return null;

  const shoRelateButtons = !isNotRelatable && !isRelatable;
  const showAddToProfile = !isAddedInProfile && isRelatable;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <StyledText style={styles.headerTitle} variant="h3">
          {title}
        </StyledText>
      </View>
      <View style={styles.cardContainer}>
        <ViewShot ref={shareInsightRef} options={{ format: 'png', quality: 1 }}>
          <PersonalityInsightsMainCard forShareInsightUI insight={insight} />
        </ViewShot>
      </View>
      <View style={styles.actionsContainer}>
        {showAddToProfile ? (
          <Pressable
            style={styles.addToProfileButton}
            onPress={onPressAddToProfile}
          >
            <StyledText style={styles.addToProfileText} variant="h4">
              + Add to my profile
            </StyledText>
          </Pressable>
        ) : shoRelateButtons ? (
          <View style={styles.socialButtonsRow}>
            <ActionButtons type="not_me" onPress={onTasteNotLikeIt} />
            <ActionButtons type="thats_me" onPress={onTasteLikeIt} />
          </View>
        ) : null}
        <View style={styles.socialButtonsRow}>
          <DmMessageCardView
            label={'Stories'}
            platform="insta"
            onPress={() => captureAndShare('stories')}
          />
          <DmMessageCardView
            platform="whatsapp"
            onPress={() => captureAndShare('whatsapp')}
          />
        </View>
        <Pressable
          style={styles.moreButton}
          onPress={() => captureAndShare('more')}
        >
          <StyledText style={styles.moreText} variant="h4">
            More
          </StyledText>
          <ArrowIcon
            color={colors.background.tidalGreen}
            size={12}
            strokeWidth={3}
          />
        </Pressable>
      </View>
    </View>
  );
};

const ActionButtons = memo(
  ({
    type,
    onPress,
  }: {
    type: 'not_me' | 'thats_me';
    onPress?: () => void;
  }) => {
    const title = type === 'not_me' ? 'Not me' : 'That’s me';
    return (
      <Pressable style={styles.actionButtonWrap} onPress={onPress}>
        {type === 'not_me' ? (
          <UnlikeIcon strokeColor={colors.semantics.cinnamonRedRed_1} />
        ) : (
          <LikeIcon strokeColor={colors.semantics.aquaGreenGreen_1} />
        )}
        <StyledText style={styles.actionButtonTitle} variant="h4">
          {title}
        </StyledText>
      </Pressable>
    );
  }
);

const styles = StyleSheet.create({
  actionButtonTitle: {
    color: colors.common.white,
  },
  actionButtonWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: 16,
    flexDirection: 'row',
    flex: 1,
    gap: 12,
    height: 52,
    justifyContent: 'center',
  },
  actionsContainer: {
    gap: 16,
    marginTop: 24,
    paddingHorizontal: 20,
  },
  addToProfileButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
  },
  addToProfileText: {
    color: colors.primary.blueShadesBlue_6,
  },
  cardContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  container: {
    backgroundColor: colors.primary.blueShadesBlue_0,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  headerTitle: {
    color: colors.common.white,
    flex: 1,
    textAlign: 'center',
  },
  moreButton: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    padding: 4,
  },
  moreText: {
    color: colors.background.tidalGreen,
  },
  socialButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
});

export default memo(MatchMakerShareContent);
