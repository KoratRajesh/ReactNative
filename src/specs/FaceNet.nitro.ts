import { HybridObject } from 'react-native-nitro-modules';

interface FaceNet extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  compare(bitmap1: string, bitmap2: string): Promise<number>;
}

export default FaceNet;
