import { MARGIN } from '@components/shared/SortableList/config';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const tag_bg_color = 'rgba(5,5,5,0.5)';

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1, //TODO:
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderStyle: 'dashed',
    flex: 1,
    justifyContent: 'center',
    margin: MARGIN,
    minWidth: '33%',
  },
  crossButton: {
    position: 'absolute',
    right: -3,
    top: -4,
  },
  image: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    flex: 1,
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
  mainPhotoText: {
    color: colors.common.white,
  },
  mainPhotoWrapper: {
    backgroundColor: tag_bg_color,
    borderRadius: borderRadii.full,
    padding: dimensions[1],
  },
  mainTag: { bottom: 8, left: 8, position: 'absolute' },
  nonEmptyCard: {
    backgroundColor: colors.common.white,
    borderWidth: 1.2,
  },
  photoPickerCards: {
    columnGap: dimensions[3],
    flexDirection: 'row',
    flex: 1,
    flexWrap: 'wrap',
    rowGap: dimensions[4],
  },
  placeholderInsideWrap: {
    flexDirection: 'row',
    marginHorizontal: 16,
  },
  placeholderText: {
    color: colors.typography.blueDisabled,
    textAlign: 'center',
  },
  placeholderWrap: {
    alignContent: 'center',
    bottom: 0,
    flexDirection: 'row',
    height: dimensions[9],
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
    top: '40%',
  },
  scrim: {
    backgroundColor: colors.common.black,
    height: '100%',
    opacity: 0.6,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
