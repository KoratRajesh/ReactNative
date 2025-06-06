import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  compare(bitmap1: string, bitmap2: string): Promise<number>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MobileFaceNet'); 