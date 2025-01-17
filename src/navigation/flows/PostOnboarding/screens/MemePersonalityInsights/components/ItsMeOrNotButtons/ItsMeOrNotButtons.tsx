import { View } from 'react-native';
import styles from './styles';
import { CrossIcon, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';

const ItsMeOrNotButton = () => {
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
      <View style={styles.pipe} />
      <View style={styles.buttonWrapper}>
        <TickIcon
          color={colors.semantics.aquaGreenGreen_1}
          size={dimensions[5]}
        />
        <StyledText style={styles.buttonText} variant="b2">
          That’s me
        </StyledText>
      </View>
    </View>
  );
};

export default ItsMeOrNotButton;
