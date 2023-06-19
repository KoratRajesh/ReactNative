import { Platform, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    shadowColor: Platform.select({
      ios: colors.black + convertBase100ToHex(16),
      android: colors.black + convertBase100ToHex(50),
    }),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  image: {
    backgroundColor: colors.transparent,
    height: dimensions[13],
    marginTop: dimensions[2.5],
    width: dimensions[13],
  },
  pressable: { flex: 1 },
  text: {
    paddingBottom: dimensions[2.5],
    paddingTop: dimensions[1],
    textAlign: 'left',
  },
});

export { styles };
