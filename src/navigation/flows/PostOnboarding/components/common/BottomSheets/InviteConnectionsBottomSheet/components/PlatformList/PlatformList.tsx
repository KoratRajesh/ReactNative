import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { Modal, Platform } from 'react-native';
import {
  SHAREABLE_PLATFORM_LIST,
  useFetchInitData,
  useFetchReferralCard,
  useInitDataMutation,
  useUserDetailsQuery,
} from '@hooks';
import { colors, dimensions } from '@foundation';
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

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { FlatList } from 'react-native-gesture-handler';
import { LoadingModal } from '@components';
import { PlatformList } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import { PlatformTile } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components';
import { Props } from './types';
import { checkIsAppInstalled } from '@utils';
import { nonLoggedInFacebookEvent } from '@api';
import { saveToLibraryAsync } from 'expo-media-library';

const SharePlatformList = ({ onTapPlatform, source }: Props) => {
  const { data: message } = useFetchReferralCard({
    select: (data) => data.shareMessage,
  });
  const { data: initData } = useFetchInitData({
    select: (data) => ({
      credentials: data.credentials,
      userAppConfig: data.userAppConfig,
    }),
  });

  const { mutate: initMutate } = useInitDataMutation();

  const { data } = useUserDetailsQuery();
  const { data: referralCardData } = useFetchReferralCard();

  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>({
    list: [],
    isInitialized: false,
  });
  const [showLoader, setShowLoader] = useState(false);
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

  const pressHandler = useCallback(
    async (item) => {
      setShowLoader(true);

      const url = AnalyticsManager.generateAdjustInviteLink(
        `rid_${data?.obfuscatedReferrerId}`,
        AppsFlyerCampaignEnum.ExternalMemeShare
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
              instaAppId: initData?.credentials?.instagramAppId,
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
          eventType: EventEnum.InviteConnectionsBottomSheet,
          eventName: 'Social Platform clicked',
          properties: {
            platform: item.name,
            referral_ab_exp_variant: referralCardData?.userVariant ?? '',
            source,
          },
        });
        if (onTapPlatform) onTapPlatform();
        if (!initData?.userAppConfig.adEvents['first_invite_sent']) {
          initMutate({
            adEvents: {
              ...initData?.userAppConfig.adEvents,
              first_invite_sent: true,
            },
          });
          AnalyticsManager.sendAppEventToAdjust(
            AdjustEventTokenEnum.InviteFriendsInviteSent
          );
          nonLoggedInFacebookEvent({
            eventName: 'invite_friends_invite_sent',
          });
          AnalyticsManager.registerAdsEvent('invite_friends_invite_sent');
        }
        return;
      }

      // appsFlyer.generateInviteLink(
      //   {
      //     brandDomain: appsFlyerOptions.brandDomain,
      //     channel: '',
      //     campaign: AppsFlyerCampaignEnum.BffInvite,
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
      //         eventType: EventEnum.InviteConnectionsBottomSheet,
      //         eventName: 'Social Platform clicked',
      //         properties: {
      //           platform: item.name,
      //         },
      //       });
      // }
      // },
      // async (error) => {
      //   console.log(error);
      // }
      // );
    },
    [
      data?.obfuscatedReferrerId,
      initData?.credentials?.instagramAppId,
      initData?.userAppConfig.adEvents,
      initMutate,
      message,
      onTapPlatform,
      referralCardData?.userVariant,
      source,
    ]
  );
  return (
    <>
      <FlatList
        horizontal
        scrollEnabled
        bounces={false}
        data={installedPlatformsData.list}
        keyExtractor={(_, i) => i.toString()}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          backgroundColor: colors.monoVariants.chillGrey_1,
          // height: 100,
          gap: dimensions[5],
          paddingBottom: dimensions[8],
          paddingLeft: 20,
          flex: 1,
          paddingRight: dimensions[5],
          paddingTop: dimensions[5],
        }}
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

export default SharePlatformList;
