import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  fueCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['sm'],
    flex: 1,
    marginBottom: dimensions[20],
    marginTop: dimensions[15],
  },
  imageWrapper: {
    borderRadius: 12,
    flex: 1,
    resizeMode: 'contain',
  },
  wrapper: {
    backgroundColor: colors.black + convertBase100ToHex(70),
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
    justifyContent: 'center',
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
