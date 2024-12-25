import { AppState, Pressable, ScrollView, View } from 'react-native';

import {
  BottomSheetProvider,
  BottomSheetRef,
  Show,
  StyledText,
} from '@components';
import {
  Form,
  IncognitoTile,
  MiscSettingsCard,
  PermissionsCard,
} from './components';

import styles from './styles';

import type { PreferencePayload, Props } from './types';

import {
  InviteConnectionsBottomSheet,
  ReferralCard,
} from '../../../../components';
import { useEffect, useMemo, useRef, useState } from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import { getAge } from '@utils';
import FastImage from 'react-native-fast-image';
import { PreferenceTypes } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { dimensions } from '@foundation';

const SettingsScreen = ({
  handlePreferencesChange,
  scrollToPauseAccount = false,
}: Props) => {
  const scrollRef = useRef<ScrollView>(null);

  const [preferenceData, setPreferenceData] = useState<PreferencePayload>();
  const { mutate } = useUserDetailsMutation();
  const { data: userDob } = useUserDetailsQuery({ select: (data) => data.dob });
  const { data: isIncognitoEnabled } = useFetchInitData({
    select: (data) => data.isIncognitoEnabled,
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

  const isFocused = useIsFocused();

  useEffect(() => {
    const subscribe = AppState.addEventListener('change', (e) => {
      if (e != 'active' && preferenceData) {
        mutate(preferenceData);
        setPreferenceData(undefined);
      }
    });
    return subscribe.remove;
  }, [mutate, preferenceData]);

  if (!isFocused && preferenceData) {
    mutate(preferenceData);
    setPreferenceData(undefined);
  }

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
  };
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      if (preferenceData) {
        mutate(preferenceData);
      }
    });
    return listener;
  }, [navigation, preferenceData, mutate]);

  const presentRefSheet = () => {
    referralSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreferencesScreen,
      eventName: 'Invite friends',
    });
  };

  const goToMemePreferences = () => {
    handlePreferencesChange(PreferenceTypes.MEME_PREFERENCE);
  };

  return (
    <BottomSheetProvider>
      <View style={{ marginTop: dimensions[4] }}>
        <ScrollView
          ref={scrollRef}
          bounces={false}
          contentContainerStyle={[styles.scrollWrapper]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.innerScrollWrapper}>
            {/* Match Preferences Card */}
            <Show when={!isUnderage}>
              <View style={{ paddingHorizontal: 20 }}>
                <Form onChangeData={onChangeData} />
              </View>
            </Show>
            <Show when={!!isIncognitoEnabled}>
              <View style={{ paddingHorizontal: 20 }}>
                <IncognitoTile />
              </View>
            </Show>
            {/* Permissions Card */}
            <View style={{ paddingHorizontal: 20 }}>
              <PermissionsCard />
            </View>
            <View style={{ paddingHorizontal: 20 }}>
              <MiscSettingsCard />
            </View>
            <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
              <ReferralCard onPressInvite={presentRefSheet} />
            </View>
            <Pressable
              style={styles.preferenceButtonWrap}
              onPress={goToMemePreferences}
            >
              <StyledText style={styles.preferenceButtonText} variant="b1-m">
                Meme Preferences
              </StyledText>
              <FastImage
                source={require('@assets/images/common/Forward.webp')}
                style={styles.image}
              />
            </Pressable>
          </View>
        </ScrollView>
        <InviteConnectionsBottomSheet ref={referralSheetRef} showRewardCard />
      </View>
    </BottomSheetProvider>
  );
};

export default SettingsScreen;
