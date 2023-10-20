import type { LocalImageData, MemeTagStatus, TagMemeItemData } from '@hooks';
import { randomUUID } from 'expo-crypto';

/**
 * Initializes the meme data with the given images.
 *
 * @param {LocalImageData[]} images - An array of local image data.
 * @return {TagMemeItemData[]} The initial meme data.
 */
export const setInitialMemeData = (images: LocalImageData[]) => {
  const initialMemes: TagMemeItemData[] = images.map((image) => ({
    isValid: false,
    local: image,
    status: 'initial' as MemeTagStatus,
    categories: new Map(),
    uuid: randomUUID(),
  }));
  return initialMemes;
};
