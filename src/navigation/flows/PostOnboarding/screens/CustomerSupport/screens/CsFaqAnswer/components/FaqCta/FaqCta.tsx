import { BaseButton } from '@components';
import { View } from 'react-native';
import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';

import { CsFaqAnswerNavigationProp } from '../../types';

import MonetizationCta from '../MonetizationCta';
import InviteFriendsSection from '../InviteFriendsSection';
import TncSection from '../TncSection';
import VerifyProfileSection from '../VerifyProfileSection';
import NotificationSection from '../NotificationSection';
import UpdateProfileSection from '../UpdateProfileSection';
import PaymentReceiptSection from '../PaymentReceiptSection';
import VideoModalSection from '../VideoModalSection';

import { Props } from './types';

const FaqCta = ({ faq }: Props) => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();

  const navigateToMemeVibe = useCallback(() => {
    navigation.navigate('MemePreferences', {});
  }, [navigation]);

  const navigateToPreferences = useCallback(() => {
    navigation.navigate('Settings', { scrollToPauseAccount: false });
  }, [navigation]);

  const navigateToProfileView = useCallback(() => {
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
