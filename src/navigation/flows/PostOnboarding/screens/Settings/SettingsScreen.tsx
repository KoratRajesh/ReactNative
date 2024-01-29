import { AppState, ScrollView, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  SettingsIcon,
  BackWithShaftIcon,
  BottomSheetProvider,
  TopNavIconButton,
  ScreenFrame,
  OutlinedText,
  BottomSheetRef,
  Show,
} from '@components';
import { Form, IncognitoTile, PermissionsCard } from './components';

import { dimensions } from '@foundation';
import styles from './styles';

import type { PreferencePayload, Props } from './types';

import { InviteConnectionsBottomSheet, ReferralCard } from '../../components';
import { useEffect, useRef, useState } from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchInitData, useUserDetailsMutation } from '@hooks';
import { useIsFocused } from '@react-navigation/native';

const SettingsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };

  const [preferenceData, setPreferenceData] = useState<PreferencePayload>();
  const { mutate } = useUserDetailsMutation();
  const { data: isIncognitoEnabled } = useFetchInitData({
    select: (data) => data.isIncognitoEnabled,
  });

  const referralSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    console.log(preferenceData);
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const isFocused = useIsFocused();

  useEffect(() => {
    console.log(preferenceData);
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
    console.log(data);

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
  console.log(preferenceData);
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      console.log('before remove', preferenceData);
      if (preferenceData) {
        console.log('mutate');
        mutate(preferenceData);
      }
    });
    return listener;
  }, [navigation, preferenceData, mutate]);

  const navigateToPersonalSettingsScreen = () => {
    navigation.navigate('PersonalSettings');
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreferencesScreen,
      eventName: 'Personal Settings screen',
    });
  };

  const presentRefSheet = () => {
    referralSheetRef.current?.present();
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreferencesScreen,
      eventName: 'Invite friends',
    });
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Preferences screen">
        <View style={[styles.wrapper, wrapperStyle]}>
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.titleAlign}>
              <TopNavIconButton
                icon={<BackWithShaftIcon size={dimensions[4]} />}
                size="md"
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText variant="h2-pro">Preferences</OutlinedText>
            </View>
            <TopNavIconButton
              icon={<SettingsIcon size={dimensions[4]} />}
              size="md"
              onPress={navigateToPersonalSettingsScreen}
            />

            {/* {previousRouteName === 'UserProfile' ? (
              <AccountActionButtons />
            ) : null} */}
          </View>
          <ScrollView
            bounces={false}
            contentContainerStyle={[styles.scrollWrapper]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.innerScrollWrapper}>
              {/* Match Preferences Card */}
              <View style={{ paddingHorizontal: 20 }}>
                <Form onChangeData={onChangeData} />
              </View>
              <Show when={!!isIncognitoEnabled}>
                <View style={{ paddingHorizontal: 20 }}>
                  <IncognitoTile />
                </View>
              </Show>
              {/* Permissions Card */}
              <View style={{ paddingHorizontal: 20 }}>
                <PermissionsCard />
              </View>
              <View style={{ paddingHorizontal: 20, marginBottom: 36 }}>
                <ReferralCard variant="white" onPressInvite={presentRefSheet} />
              </View>
            </View>
          </ScrollView>
        </View>
      </ScreenFrame>
      <InviteConnectionsBottomSheet
        ref={referralSheetRef}
        showRewardCard
        onDismiss={() => {
          console.log('');
        }}
      />
    </BottomSheetProvider>
  );
};

export default SettingsScreen;
