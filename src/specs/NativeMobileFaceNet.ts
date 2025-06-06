import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface FaceComparisonNativeResult {
  similarity: number;
  isMatch: boolean;
}

export interface Spec extends TurboModule {
  compare(bitmap1: string, bitmap2: string): Promise<number>;
  compareWithResult(bitmap1: string, bitmap2: string): Promise<FaceComparisonNativeResult>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MobileFaceNet'); 