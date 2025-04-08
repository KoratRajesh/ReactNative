import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  addToProfile: {
    paddingHorizontal: dimensions[4],
  },
  header: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    gap: dimensions[5],
    paddingVertical: dimensions[4],
  },
  headerTitle: { color: colors.typography.vampireBlack },
  headerTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    padding: 12,
  },
  image: {
    aspectRatio: 1 / 1,
    borderColor: colors.monoVariants.chillGrey_3,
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

// const styles = StyleSheet.create({
//   header: {
//     paddingTop: dimensions[5],
//   },
//   headerTitle: { color: colors.typography.vampireBlack },
//   headerTitleWrapper: {
//     paddingHorizontal: dimensions[5],
//   },
//   image: {
//     aspectRatio: 0.96,
//     borderColor: colors.monoVariants.chillGrey_3,
//     width: '100%',
//   },
//   wrapper: {
//     flex: 1,
//     paddingBottom: dimensions[4],
//   },
// });
