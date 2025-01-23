import {
  CrossIcon,
  QuestionIcon,
  ScreenFrame,
  ShareIcon,
  StyledText,
} from '@components';
import { Pressable, View, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { PersonalityInsightsMainCard } from '../../components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Props } from './types';
// import ViewShot, { captureRef } from 'react-native-view-shot';
import ViewShot from 'react-native-view-shot';
import { useRef } from 'react';
// import Share from 'react-native-share';

const FirstPersonalityInsights = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const ref = useRef<ViewShot>(null);

  const closeButtonHandler = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.goBack();
  };

  const onPressShareWithFriends = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
    });
    //TODO: share insite image
    // captureRef(ref, {
    //   format: 'jpg',
    //   quality: 0.8,
    // }).then(
    //   (uri) => {
    //     console.log('Image saved to:', uri);

    //     const formattedUri = `file://${uri}`; // Add 'file://' prefix

    //     Share.open({
    //       url: formattedUri,
    //       type: 'image/jpeg',
    //       message: 'hello',
    //     })
    //       .then((res) => {
    //         console.log('Share successful:', res);
    //       })
    //       .catch((error) => {
    //         console.error('Share failed:', error);
    //       });
    //   },
    //   (error) => {
    //     console.error('Snapshot failed:', error);
    //   }
    // );
  };

  return (
    <ScreenFrame>
      {/* Background Image */}
      <FastImage
        source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
        style={styles.bgImage}
      />
      <View style={[styles.headerWrap, wrapperStyle]}>
        <View style={styles.headerButtons}>
          <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
            <CrossIcon color={colors.background.white} size={dimensions[5]} />
          </Pressable>
          <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
            <QuestionIcon
              color={colors.background.white}
              size={dimensions[5]}
            />
          </Pressable>
        </View>
      </View>
      <View style={styles.wrapper}>
        {/* Content Section */}
        <ViewShot ref={ref}>
          <View style={styles.cardWrapper}>
            <PersonalityInsightsMainCard hideShareButton />
          </View>
        </ViewShot>
        {/* Footer Section */}
        <View style={[styles.footer, buttonWrapperStyle]}>
          <View style={styles.divider} />
          <Pressable
            style={styles.shareButton}
            onPress={onPressShareWithFriends}
          >
            <ShareIcon
              color={colors.typography.tDisabled}
              size={dimensions[4]}
            />
            <StyledText style={styles.shareButtonText} variant="b1-m">
              Share with friends
            </StyledText>
          </Pressable>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default FirstPersonalityInsights;
