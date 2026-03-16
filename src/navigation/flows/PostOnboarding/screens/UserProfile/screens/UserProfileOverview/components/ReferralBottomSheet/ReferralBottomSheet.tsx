import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { ArrowIcon, LoadingModal, ProgressBar, StyledText } from '@components';
import { Modal, Pressable, View } from 'react-native';
import {
  SHAREABLE_PLATFORM_LIST,
  useFetchReferralCard,
  useUserDetailsQuery,
} from '@hooks';
import {
  openNativeShareSheet,
  shareToInstagramDirect,
  shareToWhatsapp,
} from '@hooks/memeData/useShareMemeMutation/utils';
import { useCallback, useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { PlatformList } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import { checkIsAppInstalled } from '@utils';
import styles from './styles';
import { colors } from '@foundation';

const supportedPlatforms = {
  Instagram_Direct: 'insta',
  WhatsApp: 'whatsapp',
};

const ReferralBottomSheet = ({
  source,
  heading,
  city, //when refer modal opens from intervention
}: // isChatNudge,
{
  source:
    | 'Profile Landing Page'
    | 'Chats'
    | 'Meme Screen'
    | 'Preferences'
    | 'friends tab'
    | 'matchesTab';
  isChatNudge?: boolean;
  heading?: string;
  city?: string;
}) => {
  const { data } = useUserDetailsQuery();
  const { data: referralCardData } = useFetchReferralCard();
  const progressBarDetails = referralCardData?.progressBarDetails;
  const boldSubtitle = referralCardData?.bottomSheetSubtitle.split('$')[1];
  let normalSubtitle = referralCardData?.bottomSheetSubtitle.split('$')[2];
  if (
    !boldSubtitle &&
    !normalSubtitle &&
    referralCardData?.bottomSheetSubtitle
  ) {
    normalSubtitle = referralCardData?.bottomSheetSubtitle;
  }
  const rewardedUserSubtitle = `You referred  ${
    referralCardData?.sharedProfiles?.length || 0
  } friends and won 2 pokes`;
  const { data: message } = useFetchReferralCard({
    select: (data) => data.shareMessage,
  });
  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>({
    list: [],
    isInitialized: false,
  });
  const [showLoader, setShowLoader] = useState(false);

  const pressHandler = useCallback(
    async (item) => {
      setShowLoader(true);
      const url = AnalyticsManager.generateAdjustInviteLink(
        `rid_${data?.obfuscatedReferrerId}`,
        AppsFlyerCampaignEnum.ReferToWinInvite
      );
      if (url) {
        setShowLoader(false);
        switch (item.name) {
          case 'Instagram_Direct':
            shareToInstagramDirect({
              shareUrl: url,
              type: 'image',
              isLocal: true,
              message,
              url,
            });
            break;
          case 'WhatsApp':
            shareToWhatsapp({
              url,
              type: 'image',
              isLocal: true,
              message,
              shareUrl: url,
            });
            break;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.InviteFriendsShareLinkBottomSheet,
          eventName: 'Invite friends share link',
          properties: {
            platform: item.name,
            source,
          },
        });
      }
    },
    [data?.obfuscatedReferrerId, message, source]
  );

  useEffect(() => {
    const checkPlatforms = async () => {
      const installedPlatformList: PlatformList = [];
      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform);
        if (isInstalled) {
          const platforms = ['Instagram_Direct', 'WhatsApp'];
          if (platforms.includes(platform.name)) {
            installedPlatformList.push(platform);
          }
        }
      }
      setInstalledPlatformsData({
        isInitialized: true,
        list: installedPlatformList,
      });
    };

    checkPlatforms();
  }, []);

  const dmPlatforms = installedPlatformsData.list.filter(
    (platform) => supportedPlatforms[platform.name]
  );

  const onPressMore = async () => {
    setShowLoader(true);
    const url = AnalyticsManager.generateAdjustInviteLink(
      `rid_${data?.obfuscatedReferrerId}`,
      AppsFlyerCampaignEnum.ReferToWinInvite
    );
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (url) {
      setShowLoader(false);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await openNativeShareSheet({
        shareUrl: url,
        type: 'image',
        isLocal: false, // Not local file
        message,
        url,
      });

      AnalyticsManager.logEvent({
        eventType: EventEnum.InviteFriendsShareLinkBottomSheet,
        eventName: 'Invite friends share link',
        properties: {
          platform: 'More',
          source,
        },
      });
    } else {
      setShowLoader(false);
    }
  };
  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <View style={styles.rewardWrap}>
            <LinearGradient
              colors={['#FFFFFF', '#FAFEEC', '#F6FEDD', '#FAFEEC', '#FFFFFF']}
              end={{ x: 1, y: 0 }}
              start={{ x: 0, y: 0 }}
              style={styles.gradient}
            />
            <StyledText style={styles.rewardText} variant="c1-m">
              {referralCardData.miscInfo}
            </StyledText>
          </View>
          <StyledText variant="h3">
            {heading || referralCardData.bottomSheetHeader}
          </StyledText>
        </View>
        <View style={styles.refferInfoWrap}>
          <LinearGradient
            colors={['#9ABFE5', '#D7EAFC']}
            style={styles.gradient}
          />
          <View style={styles.refferInfo}>
            <FastImage
              resizeMode="contain"
              style={styles.giftIcon}
              source={{
                uri: referralCardData.icon,
              }}
            />
            {city ? (
              <View>
                <StyledText
                  variant="b2-b"
                  style={{
                    color: colors.typography.vampireBlack,
                    textAlign: 'center',
                  }}
                >
                  Refer 2 friends from {city}
                </StyledText>
                {!!normalSubtitle && (
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.typography.onyx,
                      textAlign: 'center',
                    }}
                  >
                    {normalSubtitle}
                  </StyledText>
                )}
              </View>
            ) : boldSubtitle || normalSubtitle ? (
              <StyledText
                variant="b2-b"
                style={{
                  color: colors.typography.vampireBlack,
                  textAlign: 'center',
                }}
              >
                {boldSubtitle}
                <StyledText
                  style={{ color: colors.typography.onyx, textAlign: 'center' }}
                  variant="b2-m"
                >
                  {normalSubtitle}
                </StyledText>
              </StyledText>
            ) : (
              <StyledText
                style={{ color: colors.typography.onyx, textAlign: 'center' }}
                variant="b2-m"
              >
                {rewardedUserSubtitle}
              </StyledText>
            )}
            {progressBarDetails ? (
              <View style={styles.progressBarWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/user-profile/reward-blue.webp')}
                  style={styles.rewardIcon}
                />
                <View style={styles.progressBar}>
                  <ProgressBar
                    backgroundColor={colors.divider.dividerWhiteDiv}
                    borderColor={colors.common.transparent}
                    color={colors.primary.yaleBlue}
                    variant="sm"
                    progress={
                      progressBarDetails.invitedCount == 0
                        ? 10
                        : (progressBarDetails.invitedCount /
                            progressBarDetails.maxCount) *
                          100
                    }
                  />
                </View>
                <StyledText style={styles.progressCount} variant="c1-m">
                  {progressBarDetails.invitedCount}/
                  {progressBarDetails.maxCount}
                </StyledText>
              </View>
            ) : null}
          </View>
        </View>
        {installedPlatformsData.isInitialized && dmPlatforms.length > 0 ? (
          <View style={styles.dmCards}>
            {dmPlatforms.map((platform) => (
              <DmMessageCardView
                key={platform.name}
                platform={supportedPlatforms[platform.name]}
                onPress={() => pressHandler(platform)}
              />
            ))}
          </View>
        ) : null}
        <Pressable style={styles.moreButton} onPress={onPressMore}>
          <StyledText style={styles.moreText} variant="b2-m">
            More
          </StyledText>
          <ArrowIcon color={colors.primary.yaleBlue} size={12} />
        </Pressable>
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showLoader}
      >
        <LoadingModal />
      </Modal>
    </>
  );
};

const DmMessageCardView = ({
  platform,
  onPress,
}: {
  platform: 'insta' | 'whatsapp';
  onPress?: () => void;
}) => {
  const title = platform === 'insta' ? 'Insta DM' : 'WhatsApp';
  const borderColor = platform === 'insta' ? '#E4CBD9' : '#C0DEC4';
  const gradientColors =
    platform === 'insta'
      ? (['#FAE9D6', '#FDE8F0', '#EBE8FC'] as const)
      : (['#EAFDED', '#EAFDED'] as const);

  const source =
    platform === 'insta'
      ? require('@assets/images/meme-swipe-screen/direct.webp')
      : require('@assets/images/meme-swipe-screen/whatsapp.webp');

  return (
    <Pressable
      style={[styles.dmMessageCardWrap, { borderColor }]}
      onPress={onPress}
    >
      <LinearGradient
        colors={gradientColors}
        end={{ x: 1, y: 0 }}
        start={{ x: 0, y: 0 }}
        style={styles.gradient}
      />
      <FastImage
        resizeMode="contain"
        source={source}
        style={styles.platformIcon}
      />
      <StyledText style={styles.platform} variant="h4">
        {title}
      </StyledText>
    </Pressable>
  );
};

export default ReferralBottomSheet;
