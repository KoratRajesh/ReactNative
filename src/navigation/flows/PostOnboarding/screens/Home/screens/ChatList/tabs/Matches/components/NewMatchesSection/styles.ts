import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const iconBg = '#D9D9D9';

const styles = StyleSheet.create({
  askAIWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 8,
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: 20,
    marginRight: 'auto',
    maxWidth: Dimensions.get('window').width - 40,
    padding: 8,
  },
  datesIcon: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  heading: { color: colors.typography.vampireBlack },
  introOuter: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: iconBg,
    borderRadius: borderRadii.full,
    height: dimensions[23],
    justifyContent: 'center',
  },
  introOuterInside: {
    top: 3,
  },
  list: {
    gap: dimensions[3],
    paddingBottom: 12,
    paddingLeft: 20,
    paddingRight: 20,
  },
  listWrapper: {
    alignItems: 'flex-start',
    width: '100%',
  },
  modalList: { gap: dimensions[3] },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[5],
  },
  wrapper: { gap: dimensions[3] },
});

export default styles;
