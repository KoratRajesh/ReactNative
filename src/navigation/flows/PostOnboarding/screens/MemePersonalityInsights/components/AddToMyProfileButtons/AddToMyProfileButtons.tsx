import { Pressable, View } from 'react-native';
import styles from './styles';
import { CrossIcon, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const AddToMyProfileButtons = ({ onTapAddToProfile }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.buttonWrapper}>
        <CrossIcon
          color={colors.semantics.cinnamonRedRed_1}
          size={dimensions[6]}
        />
        <StyledText style={styles.buttonText} variant="b2">
          Not me
        </StyledText>
      </View>
      <Pressable onPress={onTapAddToProfile}>
        <TickIcon
          color={colors.semantics.aquaGreenGreen_1}
          size={dimensions[5]}
        />
      </Pressable>
    </View>
  );
};

export default AddToMyProfileButtons;
