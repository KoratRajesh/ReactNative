import { Pressable, View } from 'react-native';
import styles from './styles';
import { CrossIcon, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const ItsMeOrNotButton = ({ onTapNotMe, onTapThatsMe }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.buttonWrapper} onPress={onTapNotMe}>
        <CrossIcon
          color={colors.semantics.cinnamonRedRed_1}
          size={dimensions[6]}
        />
        <StyledText style={styles.buttonText} variant="b2">
          Not me
        </StyledText>
      </Pressable>
      <View style={styles.pipe} />
      <Pressable style={styles.buttonWrapper} onPress={onTapThatsMe}>
        <TickIcon
          color={colors.semantics.aquaGreenGreen_1}
          size={dimensions[5]}
        />
        <StyledText style={styles.buttonText} variant="b2">
          That’s me
        </StyledText>
      </Pressable>
    </View>
  );
};

export default ItsMeOrNotButton;
