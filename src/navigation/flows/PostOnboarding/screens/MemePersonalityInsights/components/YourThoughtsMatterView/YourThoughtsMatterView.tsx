import { Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { GradientBorderView, StyledText } from '@components';

const YourThoughtsMatterView = ({ onTapShareFeedback }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onTapShareFeedback}>
      <GradientBorderView>
        <StyledText style={{ padding: 10 }}>Auto-sized Box</StyledText>
      </GradientBorderView>

      {/* <View style={styles.insideWrap}>
        <StyledText style={styles.suggestionTextWrap}>
          <StyledText style={styles.bullet} variant="c1">
            ✦
          </StyledText>{' '}
          <StyledText style={styles.suggestionText} variant="b2-i">
            Created by Schmooze, designed for you!
          </StyledText>
        </StyledText>
      </View> */}
    </Pressable>
  );
};

export default YourThoughtsMatterView;
