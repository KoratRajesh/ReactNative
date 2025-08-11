import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

class MemeSwipeCountManager {
  constructor() {
    throw new Error('Cannot create an instance of MemeSwipeCountManager');
  }

  static #swipeCount = -1;
  static get swipeCount() {
    if (this.#swipeCount === -1) {
      this.#swipeCount = 0;
    }

    return this.#swipeCount;
  }

  static increment() {
    const updatedSwipeCount = this.#swipeCount + 1;
    this.#swipeCount = updatedSwipeCount;
    primitiveStorage.set(MetaInfoStorageKeys.MemeSwipes, updatedSwipeCount);

    //LOGIC FOR SHORTCUT FEATURE TOOLTIP
    const key = MetaInfoStorageKeys.SwipeCountAfterShortcutEnable;
    const count = primitiveStorage.getNumber(key);
    if (count !== undefined && count < 2) primitiveStorage.set(key, count + 1);
  }

  static reset() {
    this.#swipeCount = 0;
    primitiveStorage.set(MetaInfoStorageKeys.MemeSwipes, 0);
  }

  static initialize(count: number) {
    this.#swipeCount = count;
    primitiveStorage.set(MetaInfoStorageKeys.MemeSwipes, count);
    primitiveStorage.set(MetaInfoStorageKeys.MatchFetchTimeStamp, Date.now());
  }
}

export default MemeSwipeCountManager;
