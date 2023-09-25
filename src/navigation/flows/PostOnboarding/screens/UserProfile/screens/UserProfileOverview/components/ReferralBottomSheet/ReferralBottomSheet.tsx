import { Platform, View } from 'react-native';
import { Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';

import styles from './styles';
import { useCallback, useEffect, useState } from 'react';
import { PlatformList } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import {
  SHAREABLE_PLATFORM_LIST,
  useFetchReferralCard,
  useUserDetailsQuery,
} from '@hooks';
import { checkIsAppInstalled } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/utils';
import { FlatList } from 'react-native-gesture-handler';

import { saveToLibraryAsync } from 'expo-media-library';
import {
  openNativeShareSheet,
  shareAsSMS,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSnapchat,
  shareToTwitter,
  shareToWhatsapp,
} from '@hooks/memeData/useShareMemeMutation/utils';
import { PlatformTile } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet/components';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import { AnalyticsManager, EventEnum } from '@managers';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;

const ReferralBottomSheet = () => {
  const { data } = useUserDetailsQuery();
  const { data: progressBarDetails } = useFetchReferralCard({
    select: (data) => data.progressBarDetails,
  });

  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>({
    list: [],
    isInitialized: false,
  });

  const message =
    progressBarDetails && progressBarDetails.invitedCount < 2
      ? `Did you hear about this app called Schmooze? You get to swipe memes and match with people. It’s been so different and fun dating this way. I feel you should totally try it out!🥳\n
Join through my referral link, and we both get some SuperVibes to help you match if you are in the first 10 to join! 😄\n
Download the app and join me.\n`
      : 'Yo! I joined Schmooze. Such an amazing app to be on. You should definitely check it out. You can download the app from here\n';

  const pressHandler = useCallback(
    async (item) => {
      appsFlyer.generateInviteLink(
        {
          brandDomain: appsFlyerOptions.brandDomain,
          channel: '',
          campaign: appsFlyerOptions.campaign,
          customerID: data ? data.userId.toString() : '0000',
        },

        async (url: string) => {
          if (url) {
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
                shareToTwitter({
                  url,
                  type: 'image',
                  isLocal: true,
                  message,
                  shareUrl: url,
                });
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
                  type: 'image',
                  url,
                  message,
                });
                break;
            }
            AnalyticsManager.logEvent({
              eventType: EventEnum.InviteFriendsShareLinkBottomSheet,
              eventName: 'Clicked platform',
              properties: {
                platform: item.name,
              },
            });
          }
        },
        async (error) => {
          console.log(error);
        }
      );
    },
    [data, message]
  );

  useEffect(() => {
    const checkAllPlatforms = async () => {
      const installedPlatformList: PlatformList = [];

      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform, false);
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
            You get your reward once 2 friends complete the profile by 100% and
            start swiping memes.
          </StyledText>
        </View>
      </Show>
      <View style={{ padding: 20 }}>
        <FlatList
          horizontal
          scrollEnabled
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
    </View>
  );
};

export default ReferralBottomSheet;
