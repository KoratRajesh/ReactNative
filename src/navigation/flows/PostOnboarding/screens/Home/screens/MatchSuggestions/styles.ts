import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  tagline: {
    color: colors.darkBlue,
    textAlign: 'center',
  },
  taglineWrapper: {
    backgroundColor: colors.white + convertBase100ToHex(52),
    borderRadius: borderRadii['xl'],
    padding: dimensions[1],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
