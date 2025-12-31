import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';

const SvgComponent = ({
  colorScheme,
  icon,
  label,
  style,
  onPress,
  ...props
}: Props) => {
  return (
    <Pressable style={[styles.wrapper, style]} onPress={onPress} {...props}>
      <FastImage
        resizeMode="contain"
        style={styles.image}
        source={
          colorScheme === 'green'
            ? require('./green-button.webp')
            : colorScheme === 'light-red'
            ? require('./light-red-button.webp')
            : require('./red-button.webp')
        }
      />
      <View style={styles.contentWrapper}>
        {icon}
        <StyledText variant="h4">{label}</StyledText>
      </View>
    </Pressable>
  );
};

export default SvgComponent;
