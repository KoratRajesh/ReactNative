import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { HighlightedText, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';

const ExplainedBehaviourScoreSheet = () => {
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      gender: data.gender,
    }),
  });
  const info = `This tells you how you're doing on Schmooze – how swipe-savvy, profile-polished, and chat-charming you are.`;
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/behaviour-score/meter.webp')}
        style={styles.meterIcon}
      />
      <View style={styles.infoWrapper}>
        <StyledText variant="h3">Behaviour score, explained!</StyledText>
        <HighlightedText
          color={colors.primary.blueShadesBlue_4}
          coloredWords={['swipe', 'profile', 'chat']}
          style={styles.highlightedText}
          text={info}
        />
      </View>
      <View style={styles.scoreLogicView}>
        <StyledText style={styles.scoreLogicText} variant="b1-mi">
          {userData?.gender === 'Male'
            ? `Higher score = Higher chance to get more matches`
            : `Higher score = Higher chance to get quality matches`}
        </StyledText>
      </View>
    </View>
  );
};

export default ExplainedBehaviourScoreSheet;
