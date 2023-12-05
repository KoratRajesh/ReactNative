import { ScrollView, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  SettingsIcon,
  BackWithShaftIcon,
  BottomSheetProvider,
  TopNavIconButton,
  ScreenFrame,
  StyledText,
  OutlinedText,
  BottomSheet,
  BottomSheetRef,
  Show,
} from '@components';
import { Form, IncognitoTile, PermissionsCard } from './components';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { ReferralCard } from '../../components';
import { useRef } from 'react';
import { ReferralBottomSheet } from '../UserProfile/screens/UserProfileOverview/components';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchInitData } from '@hooks';

const HEADER_GRADIENT = ['#0D476E', '#042337'];

const SettingsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };

  const { data: isIncognitoEnabled } = useFetchInitData({
    select: (data) => data.isIncognitoEnabled,
  });

  const referralSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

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
                <Form />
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
              {/* Invite your friends card */}
              {/* <View style={{ paddingHorizontal: 20 }}>
                <InviteFriendsCard />
              </View> */}
              <View style={{ paddingHorizontal: 20 }}>
                <ReferralCard variant="white" onPressInvite={presentRefSheet} />
              </View>
            </View>
            <LinearGradient colors={HEADER_GRADIENT} style={styles.footerCard}>
              <FastImage
                source={require('@images/common/doodle-white.webp')}
                style={styles.footerDoodle}
              />
              <FastImage
                source={require('@images/phone-number-screen/doge.webp')}
                style={styles.doge}
              />
              <View>
                <StyledText style={styles.title} variant="h-ultra">
                  swipe memes,
                </StyledText>
                <StyledText style={styles.title} variant="h-ultra">
                  not people
                </StyledText>
                <StyledText
                  style={{ color: colors.silverStoneGray, marginTop: 24 }}
                  variant="b1-m"
                >
                  Made with sense of humor 🇮🇳
                </StyledText>
              </View>
            </LinearGradient>
          </ScrollView>
        </View>
      </ScreenFrame>
      <BottomSheet ref={referralSheetRef} paddingBottom={0}>
        <ReferralBottomSheet />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default SettingsScreen;
