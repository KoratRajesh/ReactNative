import { Pressable, View } from 'react-native';
import styles from './styles';
import { EditIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const ShareFeedbackButtons = ({ onTapShareFeedback }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.buttonWrapper} onPress={onTapShareFeedback}>
        <EditIcon
          color={colors.primary.blueShadesBlue_6}
          size={dimensions[3.5]}
        />
        <StyledText style={styles.buttonText} variant="b2">
          Share feedback
        </StyledText>
      </Pressable>
    </View>
  );
};

export default ShareFeedbackButtons;
