import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/types';
import { styles } from './styles';
import { Show, StyledText } from '@components';
import type { Props } from './types';
import {
  useFetchInitData,
  useFetchUgcProfile,
  useFetchMemesQuery,
} from '@hooks';
import { BasicEmptyDataTile } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/BasicEmptyDataTile';
import UgcEntryCard from '../UgcEntryCard';
import React, { useMemo } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

const MemeOfficerCard = ({
  navigateToMemeProfile,
  flow,
  profileMemesCount = 0,
  navigateToCreateHandle,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const noUgcMemeUploaded = ugcProfile?.state === 'NO_UGC_MEME_UPLOADED';
  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';

  // const showCreateYourHandle = isFeaturedCreator && !ugcProfile?.handleName;
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { data: profileMemes } = useFetchMemesQuery({ publishSection: 1 });
  const { data: memeverseData } = useFetchMemesQuery({ publishSection: 2 });
  const totalMemeverseMemes = useMemo(() => {
    if (!memeverseData) return 0;
    return memeverseData.pages[0].totalCount;
  }, [memeverseData]);
  const totalProfileMemes = useMemo(() => {
    if (!profileMemes) return 0;
    return profileMemes.pages[0].totalCount;
  }, [profileMemes]);

  const isEligible = () => {
    if (isFeaturedCreator) {
      if (ugcProfile?.handleName && config?.ugcTncAccepted) {
        return true;
      } else {
        return false;
      }
    } else {
      if (!config?.ugcTncAccepted) {
        return false;
      } else {
        return true;
      }
    }
  };
  const showButton = isEligible();

  const onPressCard = () => {
    if (showButton) {
      if (flow === 'user_profile') {
        AnalyticsManager.logEvent({
          eventType: EventEnum.UGCWidget,
          eventName: 'My memes',
          properties: {
            from:
              totalMemeverseMemes === 0 && totalProfileMemes === 0
                ? 'empty state'
                : totalMemeverseMemes > 0
                ? 'memeverse added'
                : 'my profile added',
            ugc_meme_uploaded: !noUgcMemeUploaded,
            user_type:
              ugcProfile?.type === 'UGC_FEATURED_CREATOR' ? 'FC' : 'normal',
          },
        });
      }
      navigateToMemeProfile();
    } else if (!isFeaturedCreator && !config?.ugcTncAccepted) {
      navigation.navigate('UGC', { screen: 'TnC' });
    } else if (isFeaturedCreator) {
      if (!ugcProfile?.handleName) {
        navigateToCreateHandle();
      } else if (!config?.ugcTncAccepted) {
        navigation.navigate('UGC', {
          screen: 'FcTnC',
          params: { showGuidelines: true },
        });
      }
    }
  };

  const showVerified = isFeaturedCreator && totalMemeverseMemes > 0;
  const title = isFeaturedCreator
    ? totalMemeverseMemes > 0
      ? ugcProfile?.handleName ?? ''
      : totalProfileMemes > 0
      ? 'My memes'
      : 'Featured Creator'
    : 'My memes';

  const hideCard =
    noUgcMemeUploaded || (totalMemeverseMemes === 0 && totalProfileMemes === 0);
  if (hideCard) return null;

  return (
    <View
      style={[
        styles.memeSectionView,
        { paddingHorizontal: flow == 'user_profile' ? dimensions[5] : 0 },
      ]}
    >
      <Show when={flow === 'user_profile'}>
        <View style={styles.titleWrapper}>
          <StyledText style={styles.myMemesTitle} variant="h4">
            {title}
          </StyledText>
          <Show when={showVerified}>
            <FastImage
              resizeMode="contain"
              source={require('@images/profile-verification-screen/blue-tick.webp')}
              style={styles.verifiedIcon}
            />
          </Show>
        </View>
      </Show>
      <Show
        fallback={
          <Show
            when={flow === 'user_profile'}
            fallback={
              <BasicEmptyDataTile
                imageSource={require('@assets/images/common/memes.webp')}
                title={'Add Memes'}
                onPress={onPressCard}
              />
            }
          >
            <View style={styles.container}>
              <UgcEntryCard isForEmpty onPress={onPressCard} />
              {/* <Show
                when={
                  totalMemeverseMemes === 0 &&
                  totalProfileMemes === 0 &&
                  !showCreateYourHandle
                }
              >
                <Divider color={colors.divider.dividerWhiteDiv} />
                <Pressable style={styles.addMemes} onPress={onPressCard}>
                  <PlusIcon color={colors.primary.yaleBlue} size={16} />
                  <StyledText style={styles.addMemesText}>Add memes</StyledText>
                </Pressable>
              </Show> */}
            </View>
          </Show>
        }
        when={
          !noUgcMemeUploaded &&
          (totalMemeverseMemes > 0 || totalProfileMemes > 0)
        }
      >
        <Show
          when={flow === 'edit_profile' && profileMemesCount === 0}
          fallback={
            <View style={styles.container}>
              <UgcEntryCard isForEmpty={false} onPress={onPressCard} />
            </View>
          }
        >
          <BasicEmptyDataTile
            imageSource={require('@assets/images/common/memes.webp')}
            title={'Add Memes'}
            onPress={onPressCard}
          />
        </Show>
      </Show>
    </View>
  );
};

export default React.memo(MemeOfficerCard);
