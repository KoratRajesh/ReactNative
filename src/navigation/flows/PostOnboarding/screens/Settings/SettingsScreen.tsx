import { Image, Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import {
  BackWithShaftIcon,
  BottomSheetProvider,
  IconButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TextButton,
} from '@components';
import { Form, InviteFriendsCard, PermissionsCard } from './components';

import { dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import AccountActionButtons from './components/AccountActionButtons';
import { useNavigationState } from '@react-navigation/native';

const VERSION: string = Constants.expoConfig?.version ?? '';
const TNC_URL: string = Constants.expoConfig?.extra?.termsAndConditionsUrl;
const PP_URL: string = Constants.expoConfig?.extra?.privacyPolicyUrl;

const SettingsScreen = ({ navigation }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const listStyle = { paddingBottom: Math.max(dimensions[5], bottom) };
  const navigationState = useNavigationState((state) => state);
  const previousRouteName =
    navigationState.routes[navigationState.index - 1]?.name;

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const openTermsAndConditions = async () => {
    const canOpenLink = await Linking.canOpenURL(TNC_URL);
    if (canOpenLink) {
      Linking.openURL(TNC_URL);
    }
  };

  const openPrivacyPolicy = async () => {
    const canOpenLink = await Linking.canOpenURL(PP_URL);
    if (canOpenLink) {
      Linking.openURL(PP_URL);
    }
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={[styles.wrapper, wrapperStyle]}>
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.titleAlign}>
              <IconButton
                icon={<BackWithShaftIcon size={dimensions[4]} />}
                size="md"
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText shadowVariant="sm" variant="h2-pro">
                Preferences
              </OutlinedText>
            </View>
            {previousRouteName === 'UserProfile' ? (
              <AccountActionButtons />
            ) : null}
          </View>
          <ScrollView
            contentContainerStyle={[styles.scrollWrapper, listStyle]}
            showsVerticalScrollIndicator={false}
          >
            {/* Match Preferences Card */}
            <Form />

            {/* Permissions Card */}
            <PermissionsCard />

            {/* Invite your friends card */}
            <InviteFriendsCard />

            {/* Bottom Logo */}
            <View style={styles.bottomContainer}>
              <Image
                resizeMode="contain"
                source={require('@images/settings-screen/logo.webp')}
                style={styles.logo}
              />
              <StyledText variant="c1-m">Version {VERSION}</StyledText>
              <StyledText variant="c1-m">Laugh your way to love</StyledText>
            </View>
            <View style={styles.footer}>
              <TextButton
                colorScheme="black"
                label="Terms & Conditions"
                size="sm"
                onPress={openTermsAndConditions}
              />
              <TextButton
                colorScheme="black"
                label="Privacy Policy"
                size="sm"
                onPress={openPrivacyPolicy}
              />
            </View>
          </ScrollView>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default SettingsScreen;
