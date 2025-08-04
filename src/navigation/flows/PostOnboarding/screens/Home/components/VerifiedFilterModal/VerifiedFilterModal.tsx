import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { BaseButton, HighlightedText } from '@components';
import { useNavigation } from '@react-navigation/native';
import { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import { Props } from './types';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const VerifiedFilterModal = ({ onClose, name, photoUrl }: Props) => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();

  const onPressVerify = () => {
    onClose();
    AnalyticsManager.logEvent({
      eventType: EventEnum.VerifyProfileNudge,
      eventName: 'Clicked',
      properties: {
        flow: 'other_user_verified_filter',
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { scrollToSection: 'verify' },
    });
  };
  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage source={{ uri: photoUrl }} style={styles.image} />
        <FastImage
          source={require('@images/profile-verification-screen/verified-icon.webp')}
          style={styles.offlineIcon}
        />
      </View>
      <View style={styles.textWrapper}>
        <HighlightedText
          exactMatch
          color={colors.primary.yaleBlue}
          coloredWords={[name, 'Verify', 'your', 'profile']}
          style={styles.text}
          text={`${name} only sees likes from verified users first. Verify your profile to make sure you're in the spotlight!`}
        />
      </View>
      <BaseButton label="Verify now" onPress={onPressVerify} />
    </View>
  );
};

export default VerifiedFilterModal;
