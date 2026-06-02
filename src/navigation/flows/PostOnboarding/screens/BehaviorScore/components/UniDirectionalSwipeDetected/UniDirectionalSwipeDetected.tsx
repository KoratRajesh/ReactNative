import {
  ArrowDownIcon,
  ArrowIcon,
  ArrowUpIcon,
  CircularTimer,
  HighlightedText,
  OutlinedText,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useBehaviourScore } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import GradientProgressRing from '../GradientProgressRing';
import styles from './styles';
import { Props } from './types';

import { useVideoPlayer, VideoView } from 'expo-video';

const UniDirectionalSwipeDetected = ({
  title,
  info,
  oldScore,
  onClose,
  onPressHowToUse,
  onPressProgress,
  highlightedWords,
}: Props) => {
  const [isCloseEnable, setIsCloseEnable] = useState(false);
  const onTapOutside = () => {
    if (isCloseEnable) onClose();
  };
  const onTimeout = () => {
    setIsCloseEnable(true);
  };
  const { data: behaviourScoreData } = useBehaviourScore();
  const newScore = behaviourScoreData?.userBehaviourScore ?? 0;
  const diff = newScore - oldScore;

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.BSTrigger,
      eventName: 'uni swipe modal appeared',
    });
  }, []);

  const player = useVideoPlayer(
    require('@assets/videos/behaviour-score/swipe-meme.mp4'),
    (p) => {
      p.loop = true;
      p.muted = true;
    }
  );

  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (player) {
      try {
        if (isMounted.current) {
          player.play();
        }
      } catch (e) {
        console.warn('Play failed', e);
      }

      const subscription = player.addListener('statusChange', ({ status }) => {
        if (status === 'readyToPlay' && isMounted.current) {
          try {
            player.play();
          } catch (e) {
            console.warn('Play on ready failed', e);
          }
        }
      });

      return () => {
        subscription.remove();
        try {
          player.pause();
        } catch {
          //
        }
      };
    }
  }, [player]);

  const onVideoLayout = () => {
    if (player && isMounted.current) {
      try {
        player.play();
      } catch (e) {
        console.warn('Play on layout failed', e);
      }
    }
  };

  return (
    <Pressable style={styles.outerWrapper} onPress={onTapOutside}>
      <View style={styles.contentWrapper}>
        <View>
          <VideoView
            contentFit="cover"
            nativeControls={false}
            player={player}
            style={styles.mediaStyle}
            onLayout={onVideoLayout}
          />
          <View style={styles.timerWrapper}>
            <CircularTimer
              seconds={3}
              onClose={onClose}
              onTimeout={onTimeout}
            />
          </View>
        </View>
        <View style={styles.infoWrap}>
          <StyledText variant="h3">{title}</StyledText>
          <HighlightedText
            color={colors.primary.blueShadesBlue_4}
            coloredWords={highlightedWords}
            normalColor={colors.typography.vampireBlack}
            style={{ textAlign: 'center' }}
            text={info}
          />
          <Pressable style={styles.seeHowToUseWrap} onPress={onPressHowToUse}>
            <StyledText style={styles.seeHowToUse} variant="h4">
              See how to use schmooze
            </StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} size={14} />
          </Pressable>
          <Pressable style={styles.scoreInfo} onPress={onPressProgress}>
            <View style={styles.honestSwipeInfo}>
              <RenderProgressScore
                increasedBy={diff}
                progressScore={newScore}
              />
              <StyledText style={styles.honestSwipeText} variant="b1-mi">
                Honest swipes = Better matches
              </StyledText>
              <ArrowIcon color={colors.primary.yaleBlue} size={16} />
            </View>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};

const RenderProgressScore = ({
  increasedBy,
  progressScore,
}: {
  increasedBy: number;
  progressScore: number;
}) => {
  if (progressScore <= 0) {
    return null;
  }
  return (
    <View style={styles.progressRingContainer}>
      <GradientProgressRing
        color={colors.greenShades.gShadesGreen_1}
        completePercent={progressScore}
        increasedBy={increasedBy}
      >
        <LinearGradient
          colors={['#03253A', '#093B5D']}
          end={{ x: 0, y: 0 }}
          start={{ x: 0, y: 1 }}
          style={styles.gradientBackground}
        >
          <View style={styles.progressScore}>
            <OutlinedText variant="h4">{progressScore}</OutlinedText>
            {increasedBy !== undefined && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {increasedBy > 0 ? (
                  <ArrowUpIcon />
                ) : increasedBy < 0 ? (
                  <ArrowDownIcon />
                ) : null}
                <StyledText
                  variant="c1-m"
                  style={{
                    color:
                      increasedBy < 0
                        ? colors.semantics.cinnamonRedRed_1
                        : colors.semantics.aquaGreenGreen_1,
                  }}
                >
                  {Math.abs(increasedBy)}
                </StyledText>
              </View>
            )}
          </View>
        </LinearGradient>
      </GradientProgressRing>
    </View>
  );
};
export default UniDirectionalSwipeDetected;
