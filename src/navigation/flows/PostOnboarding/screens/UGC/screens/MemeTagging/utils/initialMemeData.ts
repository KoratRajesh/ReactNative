import { LocalImageData, MemeTagStatus } from '@hooks/ugc/useMemeTaggingData';

const setInitialMemeData = (images: LocalImageData[]) => {
  const initialMemes = images.map((image) => ({
    isValid: false,
    local: image,
    status: 'initial' as MemeTagStatus,
    categories: new Map(),
  }));
  return initialMemes;
};

export default setInitialMemeData;
