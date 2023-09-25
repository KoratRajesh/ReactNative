import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.chillGrey1,
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[4],
  },
  headerTitle: { color: colors.vampireBlack },
  headerTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    padding: 12,
  },
  image: {
    aspectRatio: 1 / 1,
    borderColor: colors.chillGrey3,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thin'],
    height: dimensions[12],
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
