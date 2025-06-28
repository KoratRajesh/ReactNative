import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowDownIcon,
  ArrowIcon,
  ArrowUpIcon,
  CircularTimer,
  OutlinedText,
  StyledText,
  VideoContent,
} from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useEffect, useState } from 'react';
import { Props } from './types';
import { colors } from '@foundation';
import GradientProgressRing from '../GradientProgressRing';
import { useBehaviourScore } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const UniDirectionalSwipeDetected = ({
  direction,
  oldScore,
  onClose,
  onPressHowToUse,
  onPressProgress,
}: Props) => {
  const dire = direction === 'relate' ? 'up' : direction;
  const [isCloseEnable, setIsCloseEnable] = useState(false);
  const onTapOutside = () => {
    if (isCloseEnable) onClose();
  };
  const onTimeout = () => {
    setIsCloseEnable(true);
  };
  const title = [
    {
      text: 'We have 3 meme swipes ',
    },
    {
      text: 'Lol',
      style: {
        color: colors.semantics.aquaGreen,
      },
    },
    {
      text: ' ➡️, ',
    },
    {
      text: 'Meh',
      style: {
        color: colors.semantics.cinnamonRed,
      },
    },
    {
      text: ' ⬅️, ',
    },
    {
      text: 'Relate',
      style: {
        color: colors.primary.blueShadesBlue_4,
      },
    },
    {
      text: ' ⬆️ . Use all swipes to help us learn your vibe for better matching.',
    },
  ];
  const { data: behaviourScoreData } = useBehaviourScore();
  const newScore = behaviourScoreData?.userBehaviourScore ?? 0;
  const diff = newScore - oldScore;

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.BSTrigger,
      eventName: 'uni swipe modal appeared',
    });
  }, []);

  return (
    <Pressable style={styles.outerWrapper} onPress={onTapOutside}>
      <View style={styles.contentWrapper}>
        <View>
          <VideoContent
            muted
            repeat
            paused={false}
            resizeMode="cover"
            source={require('@assets/videos/behaviour-score/swipe-meme.mp4')}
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
          <StyledText variant="h3">{`Only ${dire} swipe detected`}</StyledText>
          <StyledText style={{ textAlign: 'center' }}>
            {title.map((item, index) => (
              <StyledText
                key={index + item.text}
                style={item.style}
                variant="b1-m"
              >
                {item.text}
              </StyledText>
            ))}
          </StyledText>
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
            <OutlinedText variant="h4"> {progressScore}</OutlinedText>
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
