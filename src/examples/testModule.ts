import FaceNet from 'specs/FaceNet.nitro';
import { NitroModules } from 'react-native-nitro-modules';

export const FaceNetModule =
  NitroModules.createHybridObject<FaceNet>('FaceNet');
