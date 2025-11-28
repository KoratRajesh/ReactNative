import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const width = Dimensions.get('window').width;
const cameraWidth = width / 2;

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    elevation: 10,
    paddingBottom: 24,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    shadowColor: colors.common.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  camera: { flex: 1 },
  cameraView: {
    aspectRatio: 0.62,
    borderRadius: borderRadii.full,
    overflow: 'hidden',
    width: cameraWidth,
  },
  fallbackView: {
    backgroundColor: colors.background.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  infoHeader: {
    alignItems: 'center',
  },
  infoHeaderInside: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.sm,
    padding: dimensions[3],
  },
  infoIcon: {
    transform: [{ scaleY: -1 }],
  },
  infoText: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  insideWrapper: {
    flex: 1,
  },
  photoSensitivity: {
    backgroundColor: colors.common.white,
    borderRadius: 12,
    gap: 8,
    padding: 12,
  },
  photoSensitivityBrightnessIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  photoSensitivityInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  photoSensitivityTitle: {
    flexDirection: 'row',
    gap: 4,
  },
  tooltipIcon: { aspectRatio: 1.33, height: 14 },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    marginBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
