import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bottomBtnWrapper: {
    gap: 8,
    paddingBottom: dimensions[5],
  },
  description: { color: colors.typography.onyx },
  header: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[2],
  },
  headerTextWrapper: {
    gap: dimensions[1],
  },
  infoText: { flex: 1, textAlign: 'center' },
  infoTextWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  listItem: {
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[4],
  },
  text: {
    color: colors.typography.onyx,
    flex: 1,
  },
  unmatchText: {
    alignSelf: 'center',
    color: colors.semantics.cinnamonRedRed_1,
    padding: 6,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
});

export default styles;
