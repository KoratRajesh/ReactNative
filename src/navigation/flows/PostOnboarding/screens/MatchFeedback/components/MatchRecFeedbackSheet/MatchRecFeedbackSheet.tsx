import { FeedbackIcon, PrimaryButton, StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';
import { useMatchFeedbackNudge } from '@hooks';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const MatchRecFeedbackSheet = ({
  onPressHelpUsKnowType,
  from,
  userName,
  photoUrl,
}: Props) => {
  const { resetMatchFeedbackNudge } = useMatchFeedbackNudge();
  const titleInfo = `What did you like about ${userName}?`;
  const subTitleInfo = `Your answer is private, and helps us show you more profiles that match your vibe.`;
  const buttonTitle = 'Help us know your type';
  const bottomInfo = `${userName} won’t see your response.`;

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFeedback,
      eventName: 'sheet appear',
      properties: { from },
    });
    resetMatchFeedbackNudge();
  }, [from, resetMatchFeedbackNudge]);

  const onTapVote = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFeedback,
      eventName: 'vote button',
      properties: { from },
    });
    onPressHelpUsKnowType();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrapper}>
        <View style={styles.topViewWrap}>
          <LinearGradient
            locations={[0, 0.2, 1]}
            style={styles.gradientBg}
            colors={[
              colors.common.white,
              colors.common.white,
              colors.divider.dividerBlueDiv,
            ]}
          />
          <View style={styles.frameImageWrap}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/profile-screen-frame.webp')}
              style={styles.profileScreenFrameImage}
            />
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/feedback-badge.webp')}
              style={styles.feedbackBadge}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: photoUrl }}
              style={styles.profileImage}
            />
          </View>
          <View style={styles.notch} />
        </View>
        <View style={styles.infoTextWrap}>
          <StyledText style={styles.infoText} variant="h2">
            {titleInfo}
          </StyledText>
          <StyledText style={styles.infoText}>{subTitleInfo}</StyledText>
        </View>
      </View>
      <View style={styles.bottomWrap}>
        <PrimaryButton
          icon={<FeedbackIcon size={16} />}
          label={buttonTitle}
          onPress={onTapVote}
        />
        <View style={styles.notSeeResponse}>
          <FastImage
            source={require('@images/Onboarding/hide-icon.webp')}
            style={styles.hideIcon}
          />
          <StyledText variant="b2-m">{bottomInfo}</StyledText>
        </View>
      </View>
    </View>
  );
};

export default MatchRecFeedbackSheet;
