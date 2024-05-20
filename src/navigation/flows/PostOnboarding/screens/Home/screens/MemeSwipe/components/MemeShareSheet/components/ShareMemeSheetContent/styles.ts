import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    gap: dimensions[5],
    paddingVertical: dimensions[4],
  },
  headerTitle: { color: colors._newColors.typography.vampireBlack },
  headerTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    padding: 12,
  },
  image: {
    aspectRatio: 1 / 1,
    borderColor: colors._newColors.monoVariants.chillGrey_3,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thin'],
    height: dimensions[10],
  },
  imageWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    verticalAlgn: 'middle',
  },
  wrapper: {
    flex: 1,
    paddingBottom: dimensions[4],
  },
});

export default styles;
