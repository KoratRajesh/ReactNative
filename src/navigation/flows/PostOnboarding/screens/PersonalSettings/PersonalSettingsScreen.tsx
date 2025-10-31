import * as Application from 'expo-application';

import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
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
import { colors, dimensions } from '@foundation';
import {
  useAppAssets,
  useAuth,
  useFetchInitData,
  useSessionDetailMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';

import { EmailField } from './components';
import FastImage from '@d11/react-native-fast-image';
import { Logger } from '@utils';
import type { Props } from './types';
import { logTimeOnMixpanel } from '@navigation/helpers';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const VERSION: string = Application.nativeApplicationVersion ?? '';

const PersonalSettingsScreen = ({ navigation }: Props) => {
  const timeRef = useRef<number>(new Date().getTime());
  const { top } = useSafeAreaInsets();
  const { data: userLoginMethod } = useUserDetailsQuery({
    select: (data) => data.userLoginMethod,
  });
  const { data: assets } = useAppAssets({
    select: (data) => ({
      flyingDodge: data.other.flyingDodge,
      tnc: data.meta.tnc,
      privacyPolicy: data.meta.privacyPolicy,
    }),
  });
  const { data } = useFetchInitData();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const [loading, setLoading] = useState(false);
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
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const onPressDeleteAccount = () => {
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
    const uri = assets?.tnc ?? '';
    const canOpenLink = await Linking.canOpenURL(uri);
    if (canOpenLink) {
      Linking.openURL(uri);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.SettingsScreen,
      eventName: 'Pressed Terms and condition',
    });
  };

  const openPrivacyPolicy = async () => {
    const uri = assets?.privacyPolicy ?? '';
    const canOpenLink = await Linking.canOpenURL(uri);
    if (canOpenLink) {
      Linking.openURL(uri);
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
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              size="md"
              hitSlop={{
                top: dimensions[2],
                bottom: dimensions[2],
                left: dimensions[2],
                right: dimensions[2],
              }}
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Settings</OutlinedText>
          </View>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <View style={styles.providerMeta}>
                <StyledText style={styles.sectionTitle} variant="b1-m">
                  Login Method
                </StyledText>
                <StyledText
                  style={{ color: colors.typography.onyx }}
                  variant="b1-m"
                >
                  {userLoginMethod}
                </StyledText>
              </View>
              <Show when={!isLoggedInThroughEmail}>
                <EmailField />
              </Show>
              <Divider color={colors.divider.dividerWhiteDiv} />
              <View style={styles.legal}>
                <StyledText style={styles.sectionTitle}>Help</StyledText>
                <Pressable onPress={openSchmoozeGuide}>
                  <StyledText>Schmooze guide</StyledText>
                </Pressable>
                <Pressable onPress={openFAQ}>
                  <StyledText>FAQ</StyledText>
                </Pressable>
              </View>
              <Divider color={colors.divider.dividerWhiteDiv} />
              <View style={styles.legal}>
                <StyledText style={styles.sectionTitle}>Legal</StyledText>
                <Pressable onPress={openPrivacyPolicy}>
                  <StyledText>Privacy Policy</StyledText>
                </Pressable>
                <Pressable onPress={openTermsAndConditions}>
                  <StyledText>Terms of use</StyledText>
                </Pressable>
              </View>
              <Divider color={colors.divider.dividerWhiteDiv} />
              <View style={styles.accountActions}>
                <Pressable style={styles.signout} onPress={onPressSignout}>
                  <Show when={loading}>
                    <ActivityIndicator />
                  </Show>
                  <StyledText>Sign out</StyledText>
                </Pressable>
                <Pressable>
                  <StyledText
                    style={{ color: colors.semantics.cinnamonRed }}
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
                source={require('@images/common/appLogo.webp')}
                style={styles.logo}
              />
              <StyledText variant="c1-m">Version {VERSION}</StyledText>
              <StyledText
                style={{ color: colors.typography.blueDisabled }}
                variant="c1-m"
              >
                Laugh your way to love
              </StyledText>
            </View>
          </ScrollView>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default PersonalSettingsScreen;
