import { View, Pressable, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText, TextButton, UptrendIcon } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const PopularProfileModal = ({
  name,
  onClose,
  onPressCompliment,
  onPressSchmooze,
  uri,
}: Props) => {
  const complimentPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile,
      eventName: 'Compliment',
    });
    onPressCompliment();
  };

  const schmoozePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile,
      eventName: 'Schmooze',
    });
    onPressSchmooze();
  };
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <ProfileImage uri={uri} />
        <View style={styles.section}>
          <StyledText style={styles.text} variant="h2">
            {name} is popular on Schmooze!
          </StyledText>
          <StyledText style={[styles.text, { color: colors.onyx }]}>
            To increase your chances of getting Schmoozed by {name}, try sending
            Compliments{' '}
          </StyledText>
        </View>
        <View style={[styles.section, { alignItems: 'center' }]}>
          <BaseButton
            label="Send a Compliment"
            size="md"
            variant="greenText"
            icon={
              <FastImage
                source={require('@images/common/Thunder3D.webp')}
                style={styles.flashIcon}
              />
            }
            onPress={complimentPress}
          />
          <View style={styles.textButton}>
            <TextButton
              colorScheme="emeraldGreen"
              label="Send Schmooze anyway"
              onPress={schmoozePress}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;

const ProfileImage = ({ uri }: { uri: string }) => (
  <View style={styles.image}>
    <View style={styles.iconWrapper}>
      <LinearGradient colors={['#459B6C', '#2B6345']} style={styles.gradient}>
        <UptrendIcon color={colors.white} size={17} strokeWidth={2} />
      </LinearGradient>
    </View>
    <View style={[styles.image, { flex: 1, overflow: 'hidden' }]}>
      <Image
        blurRadius={50}
        source={{ uri }}
        style={{ flex: 1, ...StyleSheet.absoluteFillObject }}
      />
      <FastImage resizeMode="contain" source={{ uri }} style={{ flex: 1 }} />
    </View>
  </View>
);
