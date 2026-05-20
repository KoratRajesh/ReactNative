import { ChatIcon, PhoneIcon, StyledText } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { memo, useCallback, useEffect, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { BlurView } from 'expo-blur';
import { useOracleCuratedForYouQuery } from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import { convertBase100ToHex } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const callBg = '#59FFAF' + convertBase100ToHex(24);
const MatchAiProfileNudge = ({
  onPress,
  onClose,
}: {
  onClose: () => void;
  onPress: (action: 'chat' | 'call', type: 'about_me' | 'ideal_match') => void;
}) => {
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;

  const logScreenEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AISearchOptionsNudge,
        eventName,
        properties: {
          source: 'Snooze Button',
          type: 'Matchmaker',
          ...(properties ?? {}),
        },
      });
    },
    []
  );

  const openEventRef = useRef(false);
  useEffect(() => {
    if (!openEventRef.current) {
      openEventRef.current = true;
      logScreenEvent('Appeared');
    }
  }, [logScreenEvent]);

  if (!captureAboutMe && !captureIdealMatch) {
    return null;
  }
  const onChatPress = () => {
    logScreenEvent('Clicked', {
      cta: 'chat',
      interview_type: captureAboutMe ? 'about_me' : 'ideal_match',
    });
    onPress('chat', captureAboutMe ? 'about_me' : 'ideal_match');
  };

  const onCallPress = () => {
    logScreenEvent('Clicked', {
      cta: 'talk',
      interview_type: captureAboutMe ? 'about_me' : 'ideal_match',
    });
    onPress('call', captureAboutMe ? 'about_me' : 'ideal_match');
  };

  return (
    <View style={styles.wrapper}>
      <BlurView
        experimentalBlurMethod="dimezisBlurView"
        intensity={25}
        style={styles.bgWrap}
        tint="dark"
      />
      <Pressable style={styles.bgWrap} onPress={onClose} />
      <View style={styles.contentWrap}>
        <LinearGradient colors={['#0A2A43', '#06131E']} style={styles.bgWrap} />
        <View style={styles.coachContainer}>
          <StyledText style={styles.header} variant="c1">
            MATCHMAKER
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.coachImage}
          />
          <StyledText style={styles.title} variant="b-ultra">
            {`Talk to Riya, she'll help you find your ideal match`}
          </StyledText>
        </View>
        <View style={styles.buttonRow}>
          <Pressable style={styles.chatButton} onPress={onChatPress}>
            <ChatIcon color={colors.common.white} size={16} />
            <StyledText style={styles.whiteTxt}>Chat</StyledText>
          </Pressable>
          <Pressable style={styles.callButton} onPress={onCallPress}>
            <PhoneIcon color={colors.common.white} size={16} />
            <StyledText style={styles.whiteTxt}>Talk</StyledText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default memo(MatchAiProfileNudge);

const styles = StyleSheet.create({
  bgWrap: StyleSheet.absoluteFillObject,
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  callButton: {
    alignItems: 'center',
    backgroundColor: callBg,
    borderRadius: 30,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    height: 48,
    justifyContent: 'center',
  },
  chatButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: 30,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    height: 48,
    justifyContent: 'center',
  },
  coachContainer: {
    gap: dimensions[5],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 72,
  },
  contentWrap: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    gap: dimensions[7],
    overflow: 'hidden',
    paddingBottom: 44,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    padding: dimensions[4],
  },
  header: {
    color: colors.background.tidalGreen,
    letterSpacing: 2,
    textAlign: 'center',
  },
  title: {
    color: colors.primary.blueShadesBlue_10,
    textAlign: 'center',
  },
  whiteTxt: { color: colors.common.white },
  wrapper: { flex: 1, justifyContent: 'flex-end' },
});
