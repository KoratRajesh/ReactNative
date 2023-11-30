import { View, Pressable } from 'react-native';

import { StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

const PhotoMenuSheet = ({ removeCTA, updateCTA, setAsMainPhotoCTA }: Props) => {
  return (
    <View>
      <Pressable style={styles.optionWrapper} onPress={setAsMainPhotoCTA}>
        <StyledText style={styles.option} variant="b1-m">
          Set as main photo
        </StyledText>
      </Pressable>

      <View style={styles.divider} />
      <Pressable style={styles.optionWrapper} onPress={updateCTA}>
        <StyledText style={styles.option} variant="b1-m">
          Update photo
        </StyledText>
      </Pressable>

      <View style={styles.divider} />

      <Pressable style={styles.optionWrapper} onPress={removeCTA}>
        <StyledText style={styles.deleteOption} variant="b1-m">
          Remove this photo
        </StyledText>
      </Pressable>
    </View>
  );
};

export default PhotoMenuSheet;
