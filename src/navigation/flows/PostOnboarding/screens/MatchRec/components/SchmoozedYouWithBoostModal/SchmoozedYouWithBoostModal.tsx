import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ProfileBoostIcon,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, gradients } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect } from 'react';

const SchmoozedYouWithBoostModal = ({
  photoUrl,
  onClose,
  onPressBoost,
}: Props) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Boost Nudge Appeared',
      properties: {
        type: '2x_memes_activation',
      },
    });
  }, []);

  return (
    <ScreenFrame colors={gradients.tidalGreen}>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <View style={styles.topHearts}>
            <FastImage
              source={require('@images/match-recommendation-screen/hearts-header.webp')}
              style={styles.heartsImage}
            />
          </View>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <CrossIcon color={colors.primary.yaleBlue} size={20} />
          </Pressable>
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            Schmoozed
          </OutlinedText>
        </View>
        <View style={styles.body}>
          <View style={styles.imageHeaderWrap}>
            <View style={styles.imagesWrap}>
              <View style={styles.bgImage1} />
              <View style={styles.bgImage2} />
              <FastImage source={{ uri: photoUrl }} style={styles.image} />
            </View>
            <View style={styles.infoText}>
              <StyledText>Schmoozing 2x profiles today?</StyledText>
              <StyledText style={{ color: colors.primary.blueShadesBlue_3 }}>
                Get a boosted in their likes!
              </StyledText>
            </View>
          </View>
          <Pressable style={styles.boostUpsellWrap} onPress={onPressBoost}>
            <View style={styles.boostImageWrap}>
              <FastImage
                source={{ uri: photoUrl }}
                style={styles.boostFirstImage}
              />
              <FastImage
                source={require('@images/profile-boost/profile-boost-icon.webp')}
                style={styles.boostSecondImage}
              />
            </View>
            <StyledText style={styles.boostInfo} variant="h3">
              Boost your profile to get more Visibility → Likes → Matches
            </StyledText>
            <PrimaryButton
              icon={<ProfileBoostIcon />}
              label="Get boost"
              onPress={onPressBoost}
            />
          </Pressable>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozedYouWithBoostModal;
