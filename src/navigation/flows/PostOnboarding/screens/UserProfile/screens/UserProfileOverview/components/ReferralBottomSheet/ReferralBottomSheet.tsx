import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { LoadingModal, Show, StyledText } from '@components';
import { Modal, Platform, View } from 'react-native';
import {
  SHAREABLE_PLATFORM_LIST,
  useFetchInitData,
  useFetchReferralCard,
  useUserDetailsQuery,
} from '@hooks';
import {
  openNativeShareSheet,
  shareAsSMS,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSnapchat,
  shareToTwitter,
  shareToWhatsapp,
} from '@hooks/memeData/useShareMemeMutation/utils';
import { useCallback, useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { PlatformList } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import { PlatformTile } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components';
import { checkIsAppInstalled } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/utils';
import { saveToLibraryAsync } from 'expo-media-library';
import styles from './styles';

const ReferralBottomSheet = () => {
  const { data } = useUserDetailsQuery();
  const { data: progressBarDetails } = useFetchReferralCard({
    select: (data) => data.progressBarDetails,
  });

  const { data: credentials } = useFetchInitData({
    select: (data) => data.credentials,
  });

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
          case 'Download':
            saveToLibraryAsync(
              Platform.OS === 'android' ? `file:///${url}` : url ?? ''
            );
            break;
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
          case 'Instagram_Stories':
            shareToInstagramStory({
              shareUrl: url,
              url,
              type: 'image',
              isLocal: true,
              message,
              instaAppId: credentials?.instagramAppId,
            });
            break;
          case 'Text':
            shareAsSMS({
              url,
              message,
              type: 'image',
              isLocal: true,
              contacts: [],
            });
            break;
          case 'Twitter':
            setTimeout(() => {
              shareToTwitter({
                url,
                type: 'image',
                isLocal: true,
                message,
                shareUrl: url,
              });
            }, 1000);

            break;
          case 'Snapchat':
            shareToSnapchat({
              url,
              type: 'image',
              isLocal: true,
              message,
              shareUrl: url,
            });
            break;
          case 'Others':
            openNativeShareSheet({
              shareUrl: url,
              url,
              type: 'image',
              message,
            });
            break;
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.InviteFriendsShareLinkBottomSheet,
          eventName: 'Invite friends share link',
          properties: {
            platform: item.name,
          },
        });
      }
      // appsFlyer.generateInviteLink(
      //   {
      //     brandDomain: appsFlyerOptions.brandDomain,
      //     channel: '',
      //     campaign: AppsFlyerCampaignEnum.ReferToWinInvite,
      //     customerID: data ? data.userId.toString() : '0000',
      //   },

      //   async (url: string) => {
      //     if (url) {
      //       setShowLoader(false);
      //       switch (item.name) {
      //         case 'Download':
      //           saveToLibraryAsync(
      //             Platform.OS === 'android' ? `file:///${url}` : url ?? ''
      //           );
      //           break;
      //         case 'Instagram_Direct':
      //           shareToInstagramDirect({
      //             shareUrl: url,
      //             type: 'image',
      //             isLocal: true,
      //             message,
      //             url,
      //           });
      //           break;
      //         case 'WhatsApp':
      //           shareToWhatsapp({
      //             url,
      //             type: 'image',
      //             isLocal: true,
      //             message,
      //             shareUrl: url,
      //           });
      //           break;
      //         case 'Instagram_Stories':
      //           shareToInstagramStory({
      //             shareUrl: url,
      //             url,
      //             type: 'image',
      //             isLocal: true,
      //             message,
      //             instaAppId: credentials?.instagramAppId,
      //           });
      //           break;
      //         case 'Text':
      //           shareAsSMS({
      //             url,
      //             message,
      //             type: 'image',
      //             isLocal: true,
      //             contacts: [],
      //           });
      //           break;
      //         case 'Twitter':
      //           setTimeout(() => {
      //             shareToTwitter({
      //               url,
      //               type: 'image',
      //               isLocal: true,
      //               message,
      //               shareUrl: url,
      //             });
      //           }, 1000);

      //           break;
      //         case 'Snapchat':
      //           shareToSnapchat({
      //             url,
      //             type: 'image',
      //             isLocal: true,
      //             message,
      //             shareUrl: url,
      //           });
      //           break;
      //         case 'Others':
      //           openNativeShareSheet({
      //             shareUrl: url,
      //             url,
      //             type: 'image',
      //             message,
      //           });
      //           break;
      //       }
      //       AnalyticsManager.logEvent({
      //         eventType: EventEnum.InviteFriendsShareLinkBottomSheet,
      //         eventName: 'Invite friends share link',
      //         properties: {
      //           platform: item.name,
      //         },
      //       });
      //     }
      //   },
      //   async (error) => {
      //     console.log(error);
      //   }
      // );
    },
    [credentials?.instagramAppId, data, message]
  );

  useEffect(() => {
    const checkAllPlatforms = async () => {
      const installedPlatformList: PlatformList = [];

      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform);
        if (isInstalled) {
          const platformsToIgnore = [
            'Instagram_Stories',
            'Snapchat',
            'Facebook',
          ];
          if (!platformsToIgnore.includes(platform.name)) {
            installedPlatformList.push(platform);
          }
        }
      }

      setInstalledPlatformsData((data) => {
        installedPlatformList.push(...data.list);

        return {
          isInitialized: true,
          list: installedPlatformList,
        };
      });
    };

    checkAllPlatforms();
  }, []);

  if (!progressBarDetails) return null;
  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <StyledText variant="h3">Share Schmooze</StyledText>
          <FastImage
            source={require('@images/common/referFriends.webp')}
            style={{ width: 105, height: 98 }}
          />
        </View>
        <Show
          when={progressBarDetails.invitedCount < progressBarDetails.maxCount}
        >
          <View style={styles.claimSection}>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <FastImage
                source={require('@images/common/question.webp')}
                style={{ height: 20, aspectRatio: 1 }}
              />
              <StyledText style={{ textAlign: 'left' }} variant="h4">
                How to Claim?
              </StyledText>
            </View>
            <StyledText style={{ textAlign: 'left' }} variant="b2-m">
              You get your reward once 2 friends complete the profile by 100%
              and start swiping memes.
            </StyledText>
          </View>
        </Show>
        <FlatList
          horizontal
          scrollEnabled
          contentContainerStyle={styles.flatlist}
          data={installedPlatformsData.list}
          keyExtractor={(_, i) => i.toString()}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            const nameFragments = item.name.split('_');
            return (
              <PlatformTile
                title={nameFragments[1] ?? nameFragments[0]}
                onPress={() => pressHandler(item)}
              />
            );
          }}
        />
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

export default ReferralBottomSheet;
