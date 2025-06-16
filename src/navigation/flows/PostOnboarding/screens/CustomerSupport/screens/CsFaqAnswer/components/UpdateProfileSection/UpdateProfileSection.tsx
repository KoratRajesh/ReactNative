import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from '../FaqCta/styles';
import { CsFaqAnswerNavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const UpdateProfileSection = () => {
  const navigation = useNavigation<CsFaqAnswerNavigationProp>();
  const { data: userDetails } = useUserDetailsQuery();

  const onPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Update profile',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false },
    });
  };

  return (
    <Pressable style={styles.ctaWrapper} onPress={onPress}>
      <FastImage
        source={{ uri: userDetails?.userMedia[0]?.photoUrl ?? '' }}
        style={[styles.ctaIcon, { borderRadius: 9999 }]}
      />
      <StyledText style={{ flex: 1, color: colors.primary.yaleBlue }}>
        Update your profile
      </StyledText>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </Pressable>
  );
};

export default UpdateProfileSection;
