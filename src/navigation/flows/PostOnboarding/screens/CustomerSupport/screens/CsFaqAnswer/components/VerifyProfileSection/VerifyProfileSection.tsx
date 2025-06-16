import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from '../FaqCta/styles';
import { CsFaqAnswerNavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';

const VerifyProfileSection = () => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();

  const onPressVerify = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Clicked',
      properties: {
        flow: 'cs_faq',
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, scrollToSection: 'verify' },
    });
  };

  return (
    <Pressable style={styles.ctaWrapper} onPress={onPressVerify}>
      <FastImage
        resizeMode="contain"
        source={require('@images/customer-support/black-tick.webp')}
        style={{ width: 24, aspectRatio: 1 }}
      />
      <StyledText
        style={{ flex: 1, color: colors.primary.yaleBlue }}
        variant="b2-m"
      >
        Verify your profile
      </StyledText>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </Pressable>
  );
};

export default VerifyProfileSection;
