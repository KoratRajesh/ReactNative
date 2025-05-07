import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const MoreOptionBottomSheet = () => {
  const info = `Your score is calculated based on user engagement on the memes you uploaded in the month - this includes right or relate (up) swipes, time spent viewing, shares, and bookmarks. Number of uploads don't impact the score once you cross 30 meme uploads.`;
  return (
    <View style={styles.menuSheetWrap}>
      <StyledText style={styles.titleText} variant="h3">
        How is your score calculated?
      </StyledText>
      <StyledText style={styles.infoText}>{info}</StyledText>
    </View>
  );
};

export default MoreOptionBottomSheet;
