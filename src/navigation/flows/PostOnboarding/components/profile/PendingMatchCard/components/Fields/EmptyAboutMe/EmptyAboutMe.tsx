import { Pressable } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';
import { colors } from '@foundation';

const EmptyAboutMe = ({ variant, onAddAboutMe }: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };

  return (
    <Pressable
      style={[styles.innerWrapper, backgroundStyles]}
      onPress={onAddAboutMe}
    >
      <StyledText style={styles.title} variant="b2-m">
        Add more about you
      </StyledText>
    </Pressable>
  );
};

export default EmptyAboutMe;
