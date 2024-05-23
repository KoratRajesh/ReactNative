import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import FastImage from 'react-native-fast-image';
import * as Application from 'expo-application';

import {
  BackWithShaftIcon,
  BottomSheetProvider,
  Divider,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { DeleteSheets, EmailField } from './components';

import { colors, dimensions } from '@foundation';

import { AnalyticsManager, EventEnum } from '@managers';

import {
  useAppAssets,
  useAuth,
  useFetchInitData,
  useSessionDetailMutation,
  useUserDetailsQuery,
} from '@hooks';

import { Logger } from '@utils';

import type { DeleteSheetsRef, Props } from './types';
import styles from './styles';
import { logTimeOnMixpanel } from '@navigation/helpers';

const VERSION: string = Application.nativeApplicationVersion ?? '';
const TNC_URL: string = Constants.expoConfig?.extra?.termsAndConditionsUrl;
const PP_URL: string = Constants.expoConfig?.extra?.privacyPolicyUrl;

const PersonalSettingsScreen = ({ navigation }: Props) => {
  const timeRef = useRef<number>(new Date().getTime());
  const { top } = useSafeAreaInsets();
  const { data: userLoginMethod } = useUserDetailsQuery({
    select: (data) => data.userLoginMethod,
  });
  const { data: flyingDodge } = useAppAssets({
    select: (data) => data.other.flyingDodge,
  });
  const { data } = useFetchInitData();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const [loading, setLoading] = useState(false);

  const deleteSheetsRef = useRef<DeleteSheetsRef>(null);
  const signOutFromServer = useAuth((auth) => auth.signOut);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { mutate } = useSessionDetailMutation({});

  const resetDatabase = async () => {
    // const collection = database.get('messages');
    // await database.write(async () => {
    //   const allRecords = await collection.query().fetch();
    //   const deleted = allRecords.map((message) =>
    //     message.prepareDestroyPermanently()
    //   );
    //   await database.batch(deleted);
    // });
    // const chatCollection = database.get('chatrooms');
    // await database.write(async () => {
    //   const allRecords = await chatCollection.query().fetch();
    //   const deleted = allRecords.map((message) =>
    //     message.prepareDestroyPermanently()
    //   );
    //   await database.batch(deleted);
    // });
  };

  const onPressSignout = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed Sign Out',
    });
    try {
      setLoading(true);
      await resetDatabase();
      await logTimeOnMixpanel({
        lastScreen: 'PersonalSettings',
        timeOfLastScreenEnter: timeRef.current,
        mutate,
        sendEventToBackend: data?.sendSessionTimeTrackingEventToBackend ?? true,
        sendEventToMixpanel:
          data?.sendSessionTimeTrackingEventToMixpanel ?? true,
      });
      await signOutFromServer();
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign out'),
      });
    } finally {
      setLoading(false);
    }
  };

  const onPressDeleteAccount = () => {
    // deleteSheetsRef.current?.present();
    navigation.navigate('Delete', {
      screen: 'DeleteReasons',
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed delete account',
    });
  };

  const openFAQ = async () => {
    navigation.navigate('FAQ');
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed FAQ',
      properties: { screen: 'settings screen' },
    });
  };

  const openSchmoozeGuide = async () => {
    navigation.navigate('ChatMatchGuide', { screen: 'global' });
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed Schmooze guide',
    });
  };

  const openTermsAndConditions = async () => {
    const canOpenLink = await Linking.canOpenURL(TNC_URL);
    if (canOpenLink) {
      Linking.openURL(TNC_URL);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed Terms and condition',
    });
  };

  const openPrivacyPolicy = async () => {
    const canOpenLink = await Linking.canOpenURL(PP_URL);
    if (canOpenLink) {
      Linking.openURL(PP_URL);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed Privacy policy',
    });
  };

  const isLoggedInThroughEmail = useMemo(() => {
    const re =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(userLoginMethod ?? '');
  }, [userLoginMethod]);

  useEffect(() => {
    timeRef.current = new Date().getTime();
  }, []);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerRow}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[4]} />}
              size="md"
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Settings</OutlinedText>
          </View>
          <ScrollView bounces={false}>
            <View style={styles.card}>
              <View style={styles.providerMeta}>
                <StyledText style={styles.sectionTitle} variant="b1-m">
                  Login Method
                </StyledText>
                <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
                  {userLoginMethod}
                </StyledText>
              </View>
              <Show when={!isLoggedInThroughEmail}>
                <EmailField />
              </Show>
              <Divider color={colors.divider2} />
              <View style={styles.legal}>
                <StyledText style={styles.sectionTitle}>Help</StyledText>
                <Pressable onPress={openSchmoozeGuide}>
                  <StyledText>Schmooze guide</StyledText>
                </Pressable>
                <Pressable onPress={openFAQ}>
                  <StyledText>FAQ</StyledText>
                </Pressable>
              </View>
              <Divider color={colors.divider2} />
              <View style={styles.legal}>
                <StyledText style={styles.sectionTitle}>Legal</StyledText>
                <Pressable onPress={openPrivacyPolicy}>
                  <StyledText>Privacy Policy</StyledText>
                </Pressable>
                <Pressable onPress={openTermsAndConditions}>
                  <StyledText>Terms of use</StyledText>
                </Pressable>
              </View>
              <Divider color={colors.divider2} />
              <View style={styles.accountActions}>
                <Pressable style={styles.signout} onPress={onPressSignout}>
                  <Show when={loading}>
                    <ActivityIndicator />
                  </Show>
                  <StyledText>Sign out</StyledText>
                </Pressable>
                <Pressable>
                  <StyledText
                    style={{ color: colors.red }}
                    onPress={onPressDeleteAccount}
                  >
                    Delete Account
                  </StyledText>
                </Pressable>
              </View>
            </View>
            <View style={styles.bottomContainer}>
              <FastImage
                resizeMode="contain"
                style={styles.logo}
                source={{
                  uri: flyingDodge,
                }}
              />
              <StyledText style={{ marginBottom: 8 }} variant="c1-m">
                Version {VERSION}
              </StyledText>
              <StyledText variant="c1-m">Laugh your way to love</StyledText>
            </View>
          </ScrollView>
        </View>
      </ScreenFrame>
      <DeleteSheets ref={deleteSheetsRef} />
    </BottomSheetProvider>
  );
};

export default PersonalSettingsScreen;
