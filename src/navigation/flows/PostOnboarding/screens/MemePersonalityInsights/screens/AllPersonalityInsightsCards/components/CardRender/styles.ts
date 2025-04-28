import { MARGIN } from '@components/shared/SortableList/config';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addInsightWrap: {
    gap: dimensions[3],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
  },
  addInsiteText: { color: colors.typography.onyx, textAlign: 'center' },
  card: {
    aspectRatio: 0.86,
    backgroundColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    flex: 1,
    justifyContent: 'center',
    margin: MARGIN,
    minHeight: '94%',
    minWidth: '94%',
  },
  crossButton: {
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    position: 'absolute',
    right: -dimensions[1.5],
    top: -dimensions[1],
  },
  image: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    flex: 1,
    overflow: 'hidden',
  },
  incognitoTitle: { height: 32, width: 28 },
  incognitoView: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: dimensions[3],
    padding: 12,
  },
  loader: { aspectRatio: 1, height: dimensions[10] },
  mainTag: { bottom: 8, left: 8, position: 'absolute' },
  plusButton: {
    alignSelf: 'center',
    justifyContent: 'center',
  },
  scrim: {
    backgroundColor: colors.common.black,
    height: '100%',
    opacity: 0.6,
    position: 'absolute',
    width: '100%',
  },
  wrapper: { marginLeft: 7 },
});

export { styles };
