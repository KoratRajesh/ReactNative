import { View, Pressable } from 'react-native';

import { Show, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';

const PhotoMenuSheet = ({
  removeCTA,
  updateCTA,
  previewCTA,
  showRemove = true,
  captionCTA,
  captionState,
}: Props) => {
  return (
    <View>
      <Pressable style={styles.optionWrapper} onPress={previewCTA}>
        <StyledText style={styles.option} variant="b1-m">
          Preview
        </StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable style={styles.optionWrapper} onPress={updateCTA}>
        <StyledText style={styles.option} variant="b1-m">
          Update photo
        </StyledText>
      </Pressable>
      <Show when={captionState !== 'NONE'}>
        <View style={styles.divider} />
        <Pressable style={styles.optionWrapper} onPress={captionCTA}>
          <StyledText style={styles.option} variant="b1-m">
            {captionState === 'ADD' ? 'Add caption' : 'Update caption'}
          </StyledText>
        </Pressable>
      </Show>
      <Show when={showRemove}>
        <View style={styles.divider} />
        <Pressable style={styles.optionWrapper} onPress={removeCTA}>
          <StyledText style={styles.deleteOption} variant="b1-m">
            Remove this photo
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default PhotoMenuSheet;
