import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Pressable, View } from 'react-native';
import { LeafIcon, StyledText } from '@components';
import { useEffect, useRef } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import { usePendingMatches } from '@hooks';

const MemeOfficerHiringCard = ({ isFirstCard, onPressKnowMore }: Props) => {
  const { data: isWidgetVisible = false } = usePendingMatches({
    select: (data) => data.matchWidget.showWidget,
    notifyOnChangeProps: ['data'],
    enabled: false,
  });

  const progressAnim = useRef(new Animated.Value(100)).current;
  const duration = 3000;

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeOfficerDiscoveryCard,
        eventName: 'Appeared',
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  return (
    <View style={styles.mainWrapper}>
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
        <View
          style={
            isWidgetVisible
              ? styles.smallContentWrapper
              : styles.normalContentWrapper
          }
        >
          <View style={styles.headerWrap}>
            <LeafIcon size={isWidgetVisible ? 16 : 18} />
            <StyledText
              style={styles.hiringText}
              variant={isWidgetVisible ? 'h2' : 'h1'}
            >
              Schmooze is hiring!
            </StyledText>
            <View style={styles.flipLeaf}>
              <LeafIcon size={isWidgetVisible ? 16 : 18} />
            </View>
          </View>
          <View>
            <FastImage
              resizeMode="contain"
              source={require('@images/meme-swipe-screen/surprised-face.webp')}
              style={styles.surprisedFace}
            />
          </View>
          <View style={styles.infoWrap}>
            <View style={styles.infoInside}>
              <View>
                <StyledText
                  style={styles.thinkYour}
                  variant={isWidgetVisible ? 'b1-m' : 'b-ultra'}
                >
                  Think your meme game is strong?
                </StyledText>
              </View>
              <StyledText
                style={styles.youCanBecome}
                variant={isWidgetVisible ? 'b1-m' : 'b-ultra'}
              >
                You can become a{' '}
                <StyledText
                  style={styles.memeOfficerText}
                  variant={isWidgetVisible ? 'b1-m' : 'b-ultra'}
                >
                  Meme Officer
                </StyledText>{' '}
                at Schmooze! 🔥
              </StyledText>
            </View>
            <Pressable
              style={[
                styles.knowMoreNormal,
                isWidgetVisible ? styles.knowMoreSmall : {},
              ]}
              onPress={onPressKnowMore}
            >
              <StyledText
                style={{ color: colors.greenShades.gShadesGreen_8 }}
                variant="h4"
              >
                Know more
              </StyledText>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
};

export default MemeOfficerHiringCard;
