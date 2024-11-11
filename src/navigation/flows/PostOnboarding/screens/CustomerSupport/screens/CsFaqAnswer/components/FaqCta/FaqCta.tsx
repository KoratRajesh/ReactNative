import { BaseButton } from '@components';
import { View } from 'react-native';
import { Props } from './types';
import { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { CsFaqAnswerNavigationProp } from '../../types';
import MonetizationCta from '../MonetizationCta';
import InviteFriendsSection from '../InviteFriendsSection';
import TncSection from '../TncSection';
import VerifyProfileSection from '../VerifyProfileSection';

const FaqCta = ({ faq }: Props) => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();

  const navigateToMemeVibe = useCallback(() => {
    navigation.navigate('MemePreferences', {});
  }, [navigation]);

  const renderedCta = useMemo(() => {
    switch (faq?.cta_details.action) {
      case 'navigate_to_meme_vibe':
        return (
          <View style={{ alignSelf: 'center' }}>
            <BaseButton
              label={faq?.cta_details.text ?? ''}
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
      default:
        return null;
    }
  }, [faq, navigateToMemeVibe]);
  return <View>{renderedCta}</View>;
};

export default FaqCta;
