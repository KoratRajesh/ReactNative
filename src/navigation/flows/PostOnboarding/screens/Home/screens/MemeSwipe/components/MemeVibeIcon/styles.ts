import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[8],
  },
});

export { styles };
