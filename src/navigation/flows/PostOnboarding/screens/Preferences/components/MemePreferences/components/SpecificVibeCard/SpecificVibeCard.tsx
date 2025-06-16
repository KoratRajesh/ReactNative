import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import { styles } from './styles';

import type { Props } from './types';

const SpecificVibeCard = ({
  isSelected,
  vibe,
  onChange,
  imageSource,
}: Props) => {
  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };
  return (
    <Pressable
      style={[styles.cardWrapper, isSelected && styles.selectedWrapper]}
      onPress={pressHandler}
    >
      <FastImage source={{ uri: imageSource }} style={styles.gif} />
      <StyledText style={{ flex: 1 }} variant="b2-m">
        {vibe}
      </StyledText>
    </Pressable>
  );
};

export default SpecificVibeCard;
