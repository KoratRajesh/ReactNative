import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bottomSheetBackground: {
    backgroundColor: colors.background.lightBlue,
  },
  contentView: {
    alignItems: 'flex-start',
    flex: 1,
    justifyContent: 'space-between',
    marginRight: dimensions[2],
  },
  handleIndicator: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: dimensions[1.5],
    marginBottom: dimensions[1],
    width: dimensions[11],
  },
  imageIcon: {
    alignSelf: 'center',
    borderRadius: 10,
    bottom: -dimensions[2.5],
    height: dimensions[5],
    position: 'absolute',
    width: dimensions[5],
  },
  imagesContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  pressable: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: dimensions[2],
  },
  progressBarContainer: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  subtitleText: {
    color: colors.primary.blueShadesBlue_1,
    flexShrink: 1,
    marginTop: dimensions[1],
  },
  titleText: {
    color: colors.typography.blueDivText,
    letterSpacing: 1,
  },
});

// Helper functions for dynamic styles
export const getImageStyle = (index: number, imagesLength: number) => ({
  width: dimensions[10],
  height: dimensions[10],
  borderRadius: 20,
  borderWidth: index < imagesLength - 1 ? 2 : 0,
  borderColor: colors.primary.blueShadesBlue_11,
  zIndex: index * -1,
  marginLeft: index ? -dimensions[5] : 0,
});

export default styles;
