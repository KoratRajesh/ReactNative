import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

class MemeSwipeCountManager {
  constructor() {
    throw new Error('Cannot create an instance of MemeSwipeCountManager');
  }

  static #swipeCount =
    primitiveStorage.getNumber(MetaInfoStorageKeys.MemeSwipes) ?? 0;
  static get swipeCount() {
    return this.#swipeCount;
  }

  static increment() {
    const updatedSwipeCount = this.#swipeCount + 1;
    this.#swipeCount = updatedSwipeCount;
    primitiveStorage.set(MetaInfoStorageKeys.MemeSwipes, updatedSwipeCount);
  }

  static reset() {
    this.#swipeCount = 0;
    primitiveStorage.set(MetaInfoStorageKeys.MemeSwipes, 0);
  }
}

export default MemeSwipeCountManager;
