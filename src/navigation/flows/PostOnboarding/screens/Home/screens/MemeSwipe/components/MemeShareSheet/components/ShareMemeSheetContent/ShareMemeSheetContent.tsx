import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { CrossIcon, Show, StyledText } from '@components';
import PeopleSectionGroup from '../PeopleSectionGroup';
import PlatformSection from '../PlatformSection';

import styles from './styles';
import * as Haptics from 'expo-haptics';
import type { Props } from './types';
import { useEffect, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors, dimensions } from '@foundation';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-toast-message';
import {
  useAuth,
  useFetchInitData,
  useFetchReferralCard,
  useInitDataMutation,
  useShareShortcodeMutation,
} from '@hooks';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';
import { ReferEarnView } from '@navigation/flows/PostOnboarding/components/common/ReferralCard/components';
const ShareMemeSheetContent = ({
  data,
  onContactsOpen,
  onSubmit,
  onSearchOpen,
  onTapReferEarn,
}: Props) => {
  useEffect(() => {
    AnalyticsManager.registerScreen('Share meme screen');
  }, []);
  const { mutateAsync } = useShareShortcodeMutation({});
  const token = useAuth((auth) => auth.token);
  const { data: initData } = useFetchInitData();
  const hideReferCard =
    initData?.userAppConfig?.hideReferEarnInShareMeme ?? false;
  const [showReferCardCard, setShowReferCardCard] = useState(!hideReferCard);
  const { mutate: initMutate } = useInitDataMutation();

  const { data: referralCardData } = useFetchReferralCard();
  const onTapCloseReferWidget = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShareBottomSheet,
      eventName: 'Invite friends Dismiss',
      properties: {
        invited_count: referralCardData?.progressBarDetails?.invitedCount ?? 0,
        max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
        referral_ab_exp_variant: referralCardData?.userVariant ?? '',
        referral_reward_eligible: referralCardData?.isEligible ?? false,
      },
    });

    setShowReferCardCard(false);
    initMutate({
      hideReferEarnInShareMeme: true,
    });
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerTitleWrapper}>
        <FastImage
          source={{ uri: data.shareThumbnailUrl }}
          style={styles.image}
        />
        <StyledText style={styles.headerTitle} variant="h4">
          Share meme
        </StyledText>
        <View
          style={{
            flex: 1,
          }}
        />
        <Pressable
          onPress={async () => {
            const { shareUrl } = await mutateAsync({
              platformId: 10,
              postId: data.id,
              inviteUrl:
                primitiveStorage.getString(UserInfoStorageKeys.MemeShareUrl) ??
                '',
              authToken: token ?? '',
              flow: 'post',
            });
            Clipboard.setString(shareUrl);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Toast.show({
              type: 'successToast',
              text1: 'Link copied to clipboard',
              text2: 'You can now share it with your friends!',
            });
          }}
        >
          <FastImage
            source={require('@assets/images/meme-swipe-screen/clipboard-icon.webp')}
            style={{
              height: dimensions[7],
              width: dimensions[7],
              right: 12,
            }}
          />
        </Pressable>
      </View>

      <View style={styles.header}>
        <PlatformSection
          contentId={data.id}
          contentType={data.type}
          contentUrl={data.shareUrl}
          flow={data.flow}
          screen={`${data.screen}`}
          onPlatformPress={onSubmit}
        />
      </View>
      <Show when={showReferCardCard}>
        <View style={styles.refferCardWrapper}>
          <Pressable onPress={onTapReferEarn}>
            <ReferEarnView />
          </Pressable>
          <Pressable
            style={styles.closeIconWrapper}
            onPress={onTapCloseReferWidget}
          >
            <CrossIcon color={colors.common.white} size={12} strokeWidth={2} />
          </Pressable>
        </View>
      </Show>
      <PeopleSectionGroup
        data={data}
        onContactsOpen={onContactsOpen}
        onSearchOpen={onSearchOpen}
        onSubmit={onSubmit}
      />
    </View>
  );
};

export default ShareMemeSheetContent;
