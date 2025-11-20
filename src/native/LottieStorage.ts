import { NativeModules, Platform } from 'react-native';

interface LottieStorageModuleInterface {
  saveLottie(lottieJson: string): Promise<string>;
  hasSavedLottie(): Promise<boolean>;
  clearLottie(): Promise<boolean>;
}

const { LottieStorageModule } = NativeModules;

/**
 * Native module for saving and managing Lottie JSON files.
 */
class LottieStorage implements LottieStorageModuleInterface {
  async saveLottie(lottieJson: string): Promise<string> {
    if (!LottieStorageModule) {
      throw new Error('LottieStorageModule not linked.');
    }
    if (Platform.OS === 'android') {
      return LottieStorageModule.saveLottie(lottieJson);
    } else if (Platform.OS === 'ios') {
      return LottieStorageModule.saveLottie(lottieJson);
    } else {
      throw new Error(`Platform ${Platform.OS} is not supported`);
    }
  }

  /**
   * Delete the stored Lottie file from native storage.
   *
   * @returns true if deleted, false if not found
   *
   * @example
   * ```ts
   * const deleted = await LottieStorage.clearLottie();
   * console.log('Deleted:', deleted);
   * ```
   */
  async hasSavedLottie(): Promise<boolean> {
    if (!LottieStorageModule) return false;
    if (Platform.OS === 'android') {
      return LottieStorageModule.hasSavedLottie();
    } else if (Platform.OS === 'ios') {
      return LottieStorageModule.hasSavedLottie();
    } else {
      return false;
    }
  }

  async clearLottie(): Promise<boolean> {
    if (!LottieStorageModule) {
      throw new Error('LottieStorageModule not linked.');
    }
    if (typeof LottieStorageModule.clearLottie !== 'function') {
      throw new Error('clearLottie() not implemented in native module.');
    }
    if (Platform.OS === 'android') {
      return LottieStorageModule.clearLottie();
    } else if (Platform.OS === 'ios') {
      return LottieStorageModule.clearLottie();
    } else {
      return false;
    }
  }
}

export default new LottieStorage();
