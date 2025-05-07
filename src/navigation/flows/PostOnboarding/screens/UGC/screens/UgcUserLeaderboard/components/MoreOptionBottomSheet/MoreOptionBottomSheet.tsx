import { StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const MoreOptionBottomSheet = ({
  showTopCreators,
  showCalculatingScore,
}: Props) => {
  return (
    <View style={styles.menuSheetWrap}>
      <Pressable style={styles.menuOption} onPress={showTopCreators}>
        <StyledText style={styles.optionText} variant="b1-m">
          Last month’s top creators
        </StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable style={styles.menuOption} onPress={showCalculatingScore}>
        <StyledText style={styles.optionText} variant="b1-m">
          How are we calculating the score?
        </StyledText>
      </Pressable>
    </View>
  );
};

export default MoreOptionBottomSheet;
