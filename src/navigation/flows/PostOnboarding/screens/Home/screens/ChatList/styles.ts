import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  cardContentWrapper: {
    flex: 1,
  },
  csButton: {
    bottom: dimensions[4],
    position: 'absolute',
    right: dimensions[4],
  },
  csButtonImage: {
    flex: 1,
    height: dimensions[16],
    resizeMode: 'contain',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  helpIcon: {
    height: 16,
    width: 16,
  },
  talkToUsText: {
    color: colors.primary.yaleBlue,
  },
  talkToUsWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    flexDirection: 'row',
    gap: dimensions[1],
    height: dimensions[8],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
  },
  unreadIndicator: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.common.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.8,
    height: dimensions[3.5] + 3.6,
    justifyContent: 'center',
    position: 'absolute',
    right: dimensions[0],
    top: -dimensions[2],
    width: dimensions[3.5] + 3.6,
  },
  unreadText: {
    alignSelf: 'center',
    color: colors.common.white,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
