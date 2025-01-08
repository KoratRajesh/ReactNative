import { View } from 'react-native';
import { PlaceholderProps } from './types';
import styles from './styles';
import { StyledText, TipsIcon } from '@components';
import { colors, gradients } from '@foundation';

const PhotoPlaceHolder = ({ placeholderText }: PlaceholderProps) => {
  return (
    <View style={styles.placeholderWrap}>
      <View style={styles.placeholderInsideWrap}>
        <TipsIcon
          color={colors.typography.blueDisabled}
          gradientColors={gradients.primaryWhite}
          size={12}
        />
        <StyledText style={styles.placeholderText} variant="c1-m">
          {placeholderText}
        </StyledText>
      </View>
    </View>
  );
};

export default PhotoPlaceHolder;
