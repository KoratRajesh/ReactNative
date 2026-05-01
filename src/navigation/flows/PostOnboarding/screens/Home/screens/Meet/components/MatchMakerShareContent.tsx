import { memo, useRef, useCallback } from 'react';
import { ArrowIcon, StyledText } from '@components';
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

interface Props {
  insight?: MemeInsight | null;
  onPressAddToProfile: () => void;
}

const MatchMakerShareContent = ({ insight, onPressAddToProfile }: Props) => {
  const shareInsightRef = useRef<ViewShot>(null);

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

  const title = 'Share'; // 'You related!'
  if (!insight) return null;

  const showAddToProfile = true;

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
        {!showAddToProfile ? (
          <Pressable
            style={styles.addToProfileButton}
            onPress={onPressAddToProfile}
          >
            <StyledText style={styles.addToProfileText} variant="h4">
              + Add to my profile
            </StyledText>
          </Pressable>
        ) : (
          <View style={styles.socialButtonsRow}>
            <ActionButtons
              label={'Stories'}
              platform="insta"
              onPress={() => captureAndShare('stories')}
            />
            <ActionButtons
              platform="whatsapp"
              onPress={() => captureAndShare('whatsapp')}
            />
          </View>
        )}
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
    platform,
    onPress,
    label,
  }: {
    platform: 'insta' | 'whatsapp';
    onPress?: () => void;
    label?: string;
  }) => {
    const title = label || (platform === 'insta' ? 'Insta DM' : 'WhatsApp');
    return (
      <Pressable style={styles.actionButtonWrap} onPress={onPress}>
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
