import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { getIsOnSameDay } from '@utils';

class MemeSwipeCountManager {
  constructor() {
    throw new Error('Cannot create an instance of MemeSwipeCountManager');
  }

  static #swipeCount = -1;
  static get swipeCount() {
    if (this.#swipeCount === -1) {
      this.#swipeCount =
        primitiveStorage.getNumber(MetaInfoStorageKeys.MemeSwipes) ?? 0;
      const lastFetchTime =
        primitiveStorage.getNumber(MetaInfoStorageKeys.MatchFetchTimeStamp) ??
        0;
      if (!getIsOnSameDay(lastFetchTime, Date.now())) {
        this.reset();
      }
    }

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

  static initialize(count: number) {
    this.#swipeCount = count;
    primitiveStorage.set(MetaInfoStorageKeys.MemeSwipes, count);
    primitiveStorage.set(MetaInfoStorageKeys.MatchFetchTimeStamp, Date.now());
  }
}

export default MemeSwipeCountManager;
