import { View } from 'react-native';
import { PlaceholderProps } from './types';
import styles from './styles';
import { StyledText } from '@components';

const PhotoPlaceHolder = ({ placeholderText }: PlaceholderProps) => {
  return (
    <View style={styles.placeholderWrap}>
      <View style={styles.placeholderInsideWrap}>
        <StyledText style={styles.placeholderText} variant="c1-m">
          {`e.g. ${placeholderText}`}
        </StyledText>
      </View>
    </View>
  );
};

export default PhotoPlaceHolder;
