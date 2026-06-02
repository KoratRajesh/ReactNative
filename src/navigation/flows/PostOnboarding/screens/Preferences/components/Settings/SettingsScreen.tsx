import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { AppState, Modal, ScrollView, View } from 'react-native';
import { BottomSheet, BottomSheetRef, Show } from '@components';
import {
  Form,
  IncognitoTile,
  IncognitoTileRef,
  MatchLocationCard,
  MiscSettingsCard,
  PermissionsCard,
} from './components';
import {
  // InviteConnectionsBottomSheet,
  ReferralCard,
} from '../../../../components';
import type { PreferencePayload, Props, SettingsRef } from './types';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { dimensions } from '@foundation';
import {
  useFetchInitData,
  useFetchReferralCard,
  useInitDataMutation,
  useOracleCuratedForYouQuery,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';

import Toast from 'react-native-toast-message';
import { TravelPassIntroModal } from '../../../MatchLocation/components';
import { ReferralBottomSheet } from '../../../UserProfile/screens/UserProfileOverview/components';
import { getAge } from '@utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const SettingsScreen = forwardRef<SettingsRef, Props>(
  (
    {
      scrollToPauseAccount = false,
      setSwipeEnabled,
      setMatchWithGenders,
      onPressMatchLocation,
      openPurchaseScreen,
    },
    ref
  ) => {
    const scrollRef = useRef<ScrollView>(null);
    const { refetch: refetchOracleCuratedForYou } = useOracleCuratedForYouQuery(
      {}
    );
    const [preferenceData, setPreferenceData] = useState<PreferencePayload>();
    const { mutateAsync: mutate } = useUserDetailsMutation();
    const { data: userDob } = useUserDetailsQuery({
      select: (data) => data.dob,
    });
    const navigation = useNavigation();

    const isUnderage = useMemo(() => {
      if (!userDob) return true;
      const age = getAge(userDob);
      if (!age) return true;
      return age < 18;
    }, [userDob]);

    const referralSheetRef = useRef<BottomSheetRef>(null);

    if (scrollToPauseAccount) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd();
      }, 500);
    }

    useEffect(() => {
      const subscribe = AppState.addEventListener('change', async (e) => {
        if (e != 'active' && preferenceData) {
          const matchWithGendersEmpty =
            preferenceData.matchWithGenders &&
            preferenceData.matchWithGenders?.length === 0;
          if (!matchWithGendersEmpty) {
            await mutate(preferenceData);
            refetchOracleCuratedForYou();
            setPreferenceData(undefined);
          }
        }
      });
      return subscribe.remove;
    }, [mutate, preferenceData, refetchOracleCuratedForYou]);

    const onChangeData = (data: PreferencePayload) => {
      setPreferenceData((prev) => {
        return prev
          ? {
              ...prev,
              ...data,
            }
          : {
              ...data,
            };
      });
      if (data.matchWithGenders) {
        setMatchWithGenders(data.matchWithGenders);
      }
    };

    const callAPI = async () => {
      if (preferenceData) {
        await mutate(preferenceData);
        refetchOracleCuratedForYou();
        setPreferenceData(undefined);
      }
    };

    const showToast = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        visibilityTime: 3000,
        type: 'infoIconToast',
        props: {
          text: `Select "match gender" to continue`,
        },
        position: 'bottom',
      });
    };
    const incognitoTileRef = useRef<IncognitoTileRef>(null);
    const openIncognitoSheet = () => {
      incognitoTileRef.current?.openIncognitoSheet();
    };

    useImperativeHandle(ref, () => ({
      updateData: callAPI,
      openIncognitoSheet: openIncognitoSheet,
    }));

    useEffect(() => {
      const listener = navigation.addListener('beforeRemove', async (e) => {
        if (preferenceData) {
          const matchWithGendersEmpty =
            preferenceData.matchWithGenders &&
            preferenceData.matchWithGenders?.length === 0;
          if (matchWithGendersEmpty) {
            e.preventDefault();
            showToast();
          } else {
            await mutate(preferenceData);
            refetchOracleCuratedForYou();
          }
        }
      });
      return listener;
    }, [navigation, preferenceData, mutate, refetchOracleCuratedForYou]);

    const { data: referralCardData } = useFetchReferralCard();
    const presentRefSheet = () => {
      referralSheetRef.current?.present();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchPreferences,
        eventName: 'Invite friends',
        properties: {
          invited_count:
            referralCardData?.progressBarDetails?.invitedCount ?? 0,
          max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
          referral_ab_exp_variant: referralCardData?.userVariant ?? '',
          referral_reward_eligible: referralCardData?.isEligible ?? false,
        },
      });
    };

    const { data: config } = useFetchInitData();
    const [showTravelPassIntro, setShowTravelPassIntro] = useState(false);
    const introShown = !!config?.userAppConfig?.travelPassIntroCardShown;
    const { mutate: initMutate } = useInitDataMutation();

    const onTapCloseIntro = () => {
      setShowTravelPassIntro(false);
      initMutate({
        travelPassIntroCardShown: true,
      });
    };

    useEffect(() => {
      if (!introShown) {
        setShowTravelPassIntro(true);
      }
    }, [introShown]);

    return (
      <>
        <View style={{ marginTop: dimensions[4] }}>
          <ScrollView
            ref={scrollRef}
            bounces={false}
            contentContainerStyle={styles.scrollWrapper}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.innerScrollWrapper}>
              {/* Match location Card */}
              <View style={{ paddingHorizontal: 20 }}>
                <MatchLocationCard onPress={onPressMatchLocation} />
              </View>
              <Show when={!isUnderage}>
                <View style={{ paddingHorizontal: 20 }}>
                  <Form
                    setSwipeEnabled={setSwipeEnabled}
                    onChangeData={onChangeData}
                  />
                </View>
              </Show>
              <View style={{ paddingHorizontal: 20 }}>
                <IncognitoTile
                  ref={incognitoTileRef}
                  openPurchaseScreen={openPurchaseScreen}
                />
              </View>
              {/* Permissions Card */}
              <View style={{ paddingHorizontal: 20 }}>
                <PermissionsCard />
              </View>
              <View style={{ paddingHorizontal: 20 }}>
                <MiscSettingsCard />
              </View>
              <View style={{ paddingHorizontal: 20 }}>
                <ReferralCard onPressInvite={presentRefSheet} />
              </View>
            </View>
          </ScrollView>
          <BottomSheet ref={referralSheetRef} paddingBottom={0}>
            <ReferralBottomSheet source="Preferences" />
          </BottomSheet>
        </View>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={showTravelPassIntro}
        >
          <TravelPassIntroModal
            onClose={onTapCloseIntro}
            onPressMatchLocation={onPressMatchLocation}
          />
        </Modal>
      </>
    );
  }
);

export default SettingsScreen;
