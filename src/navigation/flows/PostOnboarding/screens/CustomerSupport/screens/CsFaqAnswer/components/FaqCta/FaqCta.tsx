import { BaseButton, PreferenceIcon, EyeIcon } from '@components';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useMemo } from 'react';
import { View } from 'react-native';

import { CsFaqAnswerNavigationProp } from '../../types';

import InviteFriendsSection from '../InviteFriendsSection';
import MonetizationCta from '../MonetizationCta';
import NotificationSection from '../NotificationSection';
import PaymentReceiptSection from '../PaymentReceiptSection';
import TncSection from '../TncSection';
import UpdateProfileSection from '../UpdateProfileSection';
import VerifyProfileSection from '../VerifyProfileSection';
import VideoModalSection from '../VideoModalSection';

import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';

const FaqCta = ({ faq }: Props) => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();

  const navigateToMemeVibe = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Meme preferences',
    });
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MEME_PREFERENCE,
    });
  }, [navigation]);

  const navigateToPreferences = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Preferences',
    });
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
      scrollToPauseAccount: false,
    });
    // navigation.navigate('Settings', { scrollToPauseAccount: false });
  }, [navigation]);

  const navigateToProfileView = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Profile view',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { openSelfProfile: true },
    });
  }, [navigation]);

  const renderedCta = useMemo(() => {
    switch (faq?.ctaDetails.action) {
      case 'navigate_to_meme_vibe':
        return (
          <View style={{ alignSelf: 'center' }}>
            <BaseButton
              label={faq?.ctaDetails.text ?? ''}
              size="sm"
              icon={
                <PreferenceIcon
                  color={colors.common.white}
                  size={dimensions[4]}
                />
              }
              onPress={navigateToMemeVibe}
            />
          </View>
        );

      case 'navigate_to_monetisation_READ_RECEIPT':
        return <MonetizationCta type={'READ_RECEIPT'} />;
      case 'navigate_to_monetisation_SUBSCRIPTION':
        return <MonetizationCta type={'SUBSCRIPTION'} />;
      case 'present_invite_friends_sheet':
        return <InviteFriendsSection />;
      case 'navigate_to_tnc':
        return <TncSection />;
      case 'navigate_to_profile_verify':
        return <VerifyProfileSection />;
      case 'navigate_to_preferences':
        return (
          <View style={{ alignSelf: 'center' }}>
            <BaseButton
              label={faq?.ctaDetails.text ?? ''}
              size="sm"
              icon={
                <PreferenceIcon
                  color={colors.common.white}
                  size={dimensions[4]}
                />
              }
              onPress={navigateToPreferences}
            />
          </View>
        );
      case 'navigate_to_settings_NOTIFICATIONS':
        return <NotificationSection />;
      case 'navigate_to_profile_edit':
        return <UpdateProfileSection />;
      case 'add_screenshot_for_order_receipt':
        return <PaymentReceiptSection ctaText={faq.ctaDetails.text} />;
      case 'present_video_modal':
        return <VideoModalSection />;
      case 'navigate_to_profile_view':
        return (
          <View style={{ alignSelf: 'center' }}>
            <BaseButton
              label={faq?.ctaDetails.text ?? ''}
              size="sm"
              icon={
                <EyeIcon color={colors.common.white} size={dimensions[4]} />
              }
              onPress={navigateToProfileView}
            />
          </View>
        );
      default:
        return null;
    }
  }, [faq, navigateToMemeVibe, navigateToPreferences, navigateToProfileView]);
  return <View>{renderedCta}</View>;
};

export default FaqCta;
