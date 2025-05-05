import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { IconButton, PlusIcon, StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';
import { colors, dimensions } from '@foundation';

const EmptyPromtField = ({ variant, onAddPromt }: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const source =
    variant === 'blue'
      ? require('@images/common/quoteBlue.webp')
      : require('@images/common/quoteGreen.webp');

  return (
    <Pressable
      style={[styles.innerWrapper, backgroundStyles]}
      onPress={onAddPromt}
    >
      <FastImage
        resizeMode="contain"
        source={source}
        style={styles.quoteImage}
      />
      <StyledText style={styles.title} variant="b2-m">
        Prompts make you stand out. Add yours to reveal who you are!
      </StyledText>
      <IconButton
        icon={<PlusIcon size={dimensions[3]} />}
        onPress={onAddPromt}
      />
    </Pressable>
  );
};

export default EmptyPromtField;
