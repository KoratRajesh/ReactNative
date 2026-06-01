import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  BotIcon,
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, gradients } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect } from 'react';

const SchmoozedYouWithAIProfileModal = ({
  name,
  photoUrl,
  onClose,
  onPressImproveProfile,
  totalPhotos,
  totalPrompts,
}: Props) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozeSuccessScreen,
      eventName: 'AI for Profile Nudge Appeared',
      properties: {
        photos: totalPhotos,
        prompts: totalPrompts,
      },
    });
  }, [totalPhotos, totalPrompts]);

  const onPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozeSuccessScreen,
      eventName: 'AI for Profile Nudge Clicked',
      properties: {
        photos: totalPhotos,
        prompts: totalPrompts,
      },
    });
    onPressImproveProfile();
  };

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
          <OutlinedText variant="h2-pro">Schmoozed</OutlinedText>
        </View>
        <View style={styles.body}>
          <View style={styles.imageHeaderWrap}>
            <View style={styles.imagesWrap}>
              <FastImage source={{ uri: photoUrl }} style={styles.image} />
            </View>
            <StyledText style={styles.infoText}>
              {`${name} likes profiles with photos and a good bio. Add yours!`}
            </StyledText>
          </View>
          <Pressable style={styles.upsellWrap} onPress={onPress}>
            <View style={styles.iconWrap}>
              <FastImage source={{ uri: photoUrl }} style={styles.profilePic} />
              <FastImage
                source={require('@images/common/schmooze-ai.webp')}
                style={styles.aiImage}
              />
            </View>
            <StyledText style={styles.infoText} variant="h3">
              AI can help you quickly add photos & bio
            </StyledText>
            <PrimaryButton
              icon={<BotIcon />}
              label="Improve your profile"
              onPress={onPress}
            />
          </Pressable>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozedYouWithAIProfileModal;
