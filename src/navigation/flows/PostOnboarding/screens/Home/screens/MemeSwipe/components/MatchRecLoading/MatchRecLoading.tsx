import styles from './styles';
import { HighlightedText, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';

const MatchRecLoading = () => {
  const showNormalText = false;
  return (
    <View style={styles.wrapper}>
      <Show
        when={!showNormalText}
        fallback={
          <StyledText style={styles.learningText} variant="h3">
            Learning your meme swipes to find profile that vibe
          </StyledText>
        }
      >
        <HighlightedText
          backgroundColor={colors.common.black}
          color={colors.background.tidalGreen}
          colorVariant="h3"
          coloredWords={['get', 'profiles']}
          normalColor={colors.common.white}
          style={styles.infoText}
          text={`Swipe memes and get profiles that vibe`}
          variant="h3"
        />
      </Show>
      {/* <View>
        
      </View> */}
    </View>
  );
};

export default MatchRecLoading;
