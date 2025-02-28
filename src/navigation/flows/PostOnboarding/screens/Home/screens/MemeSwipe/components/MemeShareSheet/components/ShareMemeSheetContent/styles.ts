import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  header: {
    gap: dimensions[5],
    paddingVertical: dimensions[4],
  },
  headerTitle: { color: colors.typography.vampireBlack },
  headerTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: 20,
  },
  image: {
    aspectRatio: 335 / 395,
    borderColor: colors.monoVariants.chillGrey_3,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thin'],
    // height: dimensions[10],
    flex: 1,
  },
  imageWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    verticalAlign: 'middle',
  },
  wrapper: {
    flex: 1,
    paddingBottom: dimensions[4],
  },
});

export default styles;
