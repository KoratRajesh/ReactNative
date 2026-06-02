import {
  ArrowDownIcon,
  ArrowIcon,
  ArrowUpIcon,
  CircularTimer,
  OutlinedText,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useBehaviourScore } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import GradientProgressRing from '../GradientProgressRing';
import styles from './styles';
import { Props } from './types';
import { Asset } from 'expo-asset';
import { useVideoPlayer, VideoView } from 'expo-video';

const RushedSwipesDetected = ({
  onClose,
  onPressProgress,
  oldScore,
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
      eventName: 'rage swipe modal appeared',
    });
  }, []);

  const videoAsset = useMemo(
    () =>
      Asset.fromModule(require('@assets/videos/behaviour-score/stop-meme.mp4')),
    []
  );

  const player = useVideoPlayer(videoAsset, (p) => {
    p.loop = true;
    p.muted = true;
  });

  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (player) {
      // Force settings again to be sure
      player.loop = true;
      player.muted = true;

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

  return (
    <Pressable style={styles.outerWrapper} onPress={onTapOutside}>
      <View style={styles.contentWrapper}>
        <View>
          <VideoView
            contentFit="cover"
            nativeControls={false}
            player={player}
            style={styles.mediaStyle}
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
          <StyledText variant="h3">Rushed swipes detected</StyledText>
          <StyledText style={styles.infoText} variant="b1-m">
            swiping too quickly will affect your match quality
          </StyledText>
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
export default RushedSwipesDetected;
