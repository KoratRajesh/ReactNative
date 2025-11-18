import { NativeModules, Platform } from 'react-native';

interface LottieStorageModuleInterface {
  saveLottie(lottieJson: string): Promise<string>;
  hasSavedLottie(): Promise<boolean>;
}

const { LottieStorageModule } = NativeModules;

/**
 * Native module for saving and managing Lottie JSON files on the native side.
 * This allows saving custom Lottie animations that will be used in the splash screen.
 */
class LottieStorage {
  /**
   * Save a Lottie JSON string to native local storage.
   * The saved file will be used by the splash screen on next app launch.
   *
   * @param lottieJson - The JSON string of the Lottie animation
   * @returns Promise that resolves with the file path where the Lottie was saved
   * @throws Error if the save operation fails
   *
   * @example
   * ```typescript
   * const lottieJson = JSON.stringify({
   *   v: "5.5.7",
   *   fr: 30,
   *   ip: 0,
   *   op: 60,
   *   // ... rest of Lottie JSON
   * });
   *
   * try {
   *   const filePath = await LottieStorage.saveLottie(lottieJson);
   *   console.log('Lottie saved to:', filePath);
   * } catch (error) {
   *   console.error('Failed to save Lottie:', error);
   * }
   * ```
   */
  async saveLottie(lottieJson: string): Promise<string> {
    if (!LottieStorageModule) {
      throw new Error(
        'LottieStorageModule is not available. Make sure the native module is properly linked.'
      );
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
   * Check if a saved Lottie file exists in native local storage.
   *
   * @returns Promise that resolves to true if a saved Lottie file exists, false otherwise
   *
   * @example
   * ```typescript
   * const hasSaved = await LottieStorage.hasSavedLottie();
   * if (hasSaved) {
   *   console.log('A custom Lottie animation is saved');
   * } else {
   *   console.log('No custom Lottie animation found, will use default');
   * }
   * ```
   */
  async hasSavedLottie(): Promise<boolean> {
    if (!LottieStorageModule) {
      return false;
    }

    if (Platform.OS === 'android') {
      return LottieStorageModule.hasSavedLottie();
    } else if (Platform.OS === 'ios') {
      return LottieStorageModule.hasSavedLottie();
    } else {
      return false;
    }
  }
}

export default new LottieStorage();
