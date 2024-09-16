import { colors, dimensions } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';

const width = Dimensions.get('window').width;
const cameraWidth = width / 2;
const aspectRatio = 0.62;

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    paddingBottom: 24,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
  },
  camera: { flex: 1 },
  cameraView: {
    aspectRatio,
    borderRadius: cameraWidth / aspectRatio / 2,
    overflow: 'hidden',
    width: cameraWidth,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  infoIcon: {
    transform: [{ scaleY: -1 }],
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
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
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    marginBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
