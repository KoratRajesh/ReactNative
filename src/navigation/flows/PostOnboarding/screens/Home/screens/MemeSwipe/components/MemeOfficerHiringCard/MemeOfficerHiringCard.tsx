import { Animated, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BaseButton, LeafIcon, StyledText } from '@components';
import styles from './styles';
import { useEffect, useRef } from 'react';
import { Props } from './types';

const MemeOfficerHiringCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const duration = 3000;

  useEffect(() => {
    if (isFirstCard) {
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  const onPressKnowMore = () => {
    //Navigate
  };

  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/meme-swipe-screen/sw-bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.progressContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.contentWrapper}>
        <View style={styles.headerWrap}>
          <LeafIcon size={18} />
          <StyledText style={styles.hiringText} variant="h1">
            Schmooze is hiring!
          </StyledText>
          <View style={styles.flipLeaf}>
            <LeafIcon size={18} />
          </View>
        </View>
        <FastImage
          source={require('@images/meme-swipe-screen/surprised-face.webp')}
          style={styles.surprisedFace}
        />
        <View style={styles.infoWrap}>
          <View style={styles.infoInside}>
            <View>
              <StyledText style={styles.thinkYour} variant="b-ultra">
                Think your meme game is strong?
              </StyledText>
            </View>
            <StyledText style={styles.youCanBecome} variant="b-ultra">
              You can become a{' '}
              <StyledText style={styles.memeOfficerText} variant="b-ultra">
                Meme Officer
              </StyledText>{' '}
              at Schmooze! 🔥
            </StyledText>
          </View>
          <View style={styles.knowMoreBtn}>
            <BaseButton label="Know more" size="lg" onPress={onPressKnowMore} />
          </View>
        </View>
      </View>
    </View>
  );
};

export default MemeOfficerHiringCard;
