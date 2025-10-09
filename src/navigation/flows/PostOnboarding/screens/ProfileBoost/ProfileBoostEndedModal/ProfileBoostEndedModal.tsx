import {
  BaseButton,
  ProfileBoostIcon,
  StyledText,
  UptrendIcon,
} from '@components';
import { Dimensions, FlatList, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useFetchSingleFlowProducts,
  useProfileBoostQuery,
  useShortcutConfigInfo,
  useUserDetailsQuery,
} from '@hooks';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../Home/screens/MemeSwipe/types';
import { ShortcutProfileTipsCard } from '../ProfileBoostActivatedInfoModal';
import { convertBase100ToHex } from '@utils';
import React, { useEffect, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';

const ProfileBoostEndedModal = ({ onDismiss }: { onDismiss: () => void }) => {
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const navigation = useNavigation<NavigationProp>();
  const { data: profileBoostData } = useProfileBoostQuery({});
  const { data: availableItems } = useFetchAvailableItems({});
  const boostProfileAvailable =
    availableItems?.itemsAvailable?.boostProfile ?? 0 > 0;

  const { eligiblePlans } = useShortcutConfigInfo();
  const isShortcutAvailable = eligiblePlans?.length > 0;
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.ComboOffer,
  });
  const purchaseProducts = useMemo(() => {
    return products?.data?.flowDetails?.[ProductFlow.ComboOffer] ?? [];
  }, [products?.data?.flowDetails]);
  const rocketProduct = useMemo(() => {
    return purchaseProducts.find(
      (item) => item.screenName === 'COMBO_OFFER__ROCKET'
    );
  }, [purchaseProducts]);
  const productDetails = rocketProduct?.productDetails ?? [];
  const price = isShortcutAvailable ? productDetails?.[0]?.price ?? null : null;
  const matchCount = profileBoostData?.matches?.length ?? 0;

  const { data: userData } = useUserDetailsQuery();
  const isProfileComplete = useMemo(() => {
    return (userData?.profileCompletionPercentage ?? 0) == 100;
  }, [userData?.profileCompletionPercentage]);

  const isProfileVerified = useMemo(() => {
    return userData?.isProfileVerified ?? false;
  }, [userData?.isProfileVerified]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ProfileBoostRelaunchPopup,
      eventName: 'Appeared',
      properties: {
        matches_via_boost: matchCount,
        cta: matchCount > 0 ? 'relaunch_boost' : 'get_rocket_package',
      },
    });
  }, [matchCount]);

  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <Pressable
        style={{
          flex: 1,
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: colors.common.black + convertBase100ToHex(80),
        }}
        onPress={() => {
          onDismiss();
        }}
      />
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            backgroundColor: colors.common.white,
            paddingVertical: 16,
            borderRadius: 16,
            gap: 0,
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: Dimensions.get('screen').width - 40,
          }}
        >
          <StyledText variant="h3">
            {`${
              matchCount > 0
                ? `Profile boost is finished`
                : `Your profile boost ended`
            }`}
          </StyledText>
          <View
            style={{
              flexDirection: 'row',
              marginTop: 12,
            }}
          >
            <FastImage
              source={{ uri: profilePhoto }}
              style={{
                height: 44,
                width: 44,
                borderRadius: 22,
              }}
            />
            <FastImage
              source={require('@images/profile-boost/profile-boost-icon.webp')}
              style={{
                height: 44,
                width: 44,
                borderRadius: 22,
                borderWidth: 1.2,
                borderColor: colors.common.white,
                left: -8,
              }}
            />
          </View>
          <View
            style={{
              top: -12,
              backgroundColor: colors.greenShades.gShadesGreen_10,
              borderRadius: 20,
              borderWidth: 1.2,
              borderColor: colors.divider.dividerGreenDiv,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 4,
              paddingVertical: 2,
            }}
          >
            <UptrendIcon
              color={colors.greenShades.gShadesGreen_3}
              size={dimensions[6]}
            />
            <StyledText
              variant="b2-m"
              style={{
                color: colors.greenShades.gShadesGreen_3,
              }}
            >
              {profileBoostData?.boostReachText}
            </StyledText>
          </View>
          {profileBoostData?.matches.length &&
          profileBoostData?.matches.length > 0 ? (
            <>
              <View
                style={{
                  width: '100%',
                  height: 1,
                  backgroundColor: colors.divider.dividerWhiteDiv,
                  marginBottom: 20,
                  marginTop: 12,
                }}
              />
              <StyledText>
                You got {profileBoostData?.matches.length} matches with boost
              </StyledText>
              <View style={{ width: '100%', marginTop: 16, marginBottom: 32 }}>
                <FlatList
                  horizontal
                  data={profileBoostData?.matches}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    alignContent: 'flex-start',
                    justifyContent: 'flex-start',
                    alignItems: 'flex-start',
                    paddingHorizontal: 16,
                    gap: 12,
                  }}
                  renderItem={({ item }) => (
                    <FastImage
                      source={{ uri: item.photo_url }}
                      style={{ height: 44, width: 44, borderRadius: 22 }}
                    />
                  )}
                />
              </View>
            </>
          ) : (
            <>
              <StyledText
                style={{
                  textAlign: 'left',
                  width: '100%',
                  paddingLeft: 20,
                  marginBottom: 12,
                  marginTop: 12,
                }}
              >
                For better result:
              </StyledText>
              <ShortcutProfileTipsCard
                description="Swipe memes and react to more profiles after activating boost."
                image={require('@images/profile-boost/boost-swipe-meme.webp')}
              />
              <View style={{ height: 12 }} />
              {!isProfileVerified && (
                <>
                  <ShortcutProfileTipsCard
                    description="Verified profile helps build trust for future matches."
                    image={require('@images/profile-boost/boost-verification.webp')}
                  />
                  <View style={{ height: 12 }} />
                </>
              )}
              {!isProfileComplete && isProfileVerified ? (
                <>
                  <ShortcutProfileTipsCard
                    description="Complete your profile to get better matches than usual."
                    image={require('@assets/images/behaviour-score/edit.webp')}
                  />
                  <View style={{ height: 12 }} />
                </>
              ) : null}
              <View style={{ height: 20 }} />
            </>
          )}
          <BaseButton
            icon={<ProfileBoostIcon />}
            size="mdStreach"
            label={
              price
                ? `${
                    matchCount > 0 ? 'Get' : 'Retry'
                  } rocket package for ₹${price}`
                : `${matchCount > 0 ? 'Relaunch' : 'Retry'} Boost`
            }
            onPress={() => {
              onDismiss();
              AnalyticsManager.logEvent({
                eventType: EventEnum.ProfileBoostRelaunchPopup,
                eventName: 'Relaunch',
                properties: {
                  matches_via_boost: profileBoostData?.matches.length ?? 0,
                  cta: matchCount > 0 ? 'relaunch_boost' : 'get_rocket_package',
                },
              });
              if (boostProfileAvailable) {
                navigation.navigate('UserProfile', {
                  screen: 'UserProfileOverview',
                  params: {
                    openBoostProfile: true,
                  },
                });
              } else {
                if (isShortcutAvailable) {
                  navigation.navigate('Monetization', {
                    screen: 'ComboOfferScreen',
                    params: {
                      groupType: 'CMB__SCP_BSP',
                      isSwipeable: false,
                      source: 'Profile Boost Relaunch Popup',
                    },
                  });
                } else {
                  navigation.navigate('Monetization', {
                    screen: 'Pricing',
                    params: {
                      groupType: 'BOOST_PROFILE',
                      isSwipeable: true,
                      source: 'Profile Boost Ended Modal',
                    },
                  });
                }
              }
            }}
          />
        </View>
      </View>
    </View>
  );
};

export default React.memo(ProfileBoostEndedModal);
