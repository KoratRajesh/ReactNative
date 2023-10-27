import { Seed, Tag } from '@types';
import { useReducer } from 'react';
type ImageData = {
  path: string;
  mime: string;
  data: string | null | undefined;
};

export type State = {
  isValid: boolean;
  local: ImageData;
  status: 'loading' | 'success' | 'failure' | 'initial';
  tags: Tag[];
  uuid: string;
  searchTags: SearchTag[];
};

export type SearchTag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};

export type InitialState = {
  images: {
    local: ImageData;
    uuid: string;
  }[];
  tags: Tag[];
  searchTags: SearchTag[];
};

type Action =
  | { type: 'ADD'; data: State[] }
  | { type: 'ADD_SEARCH_TAG'; memeId: string; tags: SearchTag[] }
  | { type: 'SET_CURRENT'; meme: State }
  | { type: 'REMOVE'; key: string }
  | { type: 'REMOVE_SEARCH_TAG'; memeId: string; tag: SearchTag }
  | { type: 'TOGGLE'; id: number; memeId: string; isMaxOne: boolean }
  | { type: 'EMPTY_MEME_QUEUE' };

const useSelectedMemes = (initialState: InitialState) => {
  const [{ selectedPhotos, currentMeme }, dispatch] = useReducer(
    reducer,
    [],
    () => createInitialState(initialState)
  );
  const setCurrentMeme = (meme: State) => {
    dispatch({ type: 'SET_CURRENT', meme });
  };
  const addMeme = (data: State[]) => {
    dispatch({ type: 'ADD', data });
  };

  const removeMeme = (key: string) => {
    dispatch({ type: 'REMOVE', key });
  };

  const toggleIsSelected = (id: number, memeId: string, isMaxOne: boolean) => {
    dispatch({ type: 'TOGGLE', id, memeId, isMaxOne });
  };

  const addSearchTag = (memeId: string, tags: SearchTag[]) => {
    dispatch({ type: 'ADD_SEARCH_TAG', memeId, tags });
  };

  const removeSearchTag = (memeId: string, tag: SearchTag) => {
    dispatch({ type: 'REMOVE_SEARCH_TAG', memeId, tag });
  };

  const isDataPublishable = () => {
    const validityArray = selectedPhotos.map(
      (meme) => meme.isValid && meme.searchTags.length > 0
    );
    return !validityArray.includes(false);
  };

  const getMemeData = () => {
    return selectedPhotos.map((meme) => {
      const { searchTags, local } = meme;
      const tags = searchTags.map((tag) => ({
        ...tag,
        type: tag.type ?? 0,
        type_meta: tag.type_meta ?? '',
      }));
      const selectedSeeds: Omit<Seed, 'isSelected'>[] = [];

      meme.tags.forEach((tag) => {
        tag.seeds.forEach((seed) => {
          if (seed.isSelected) {
            selectedSeeds.push({
              id: seed.id,
              name: seed.name,
              type: seed.type,
              type_meta: seed.type_meta,
            });
          }
        });
      });
      return {
        ...meme,
        tags: [...tags, ...selectedSeeds],
        url: local,
        type: local.mime.slice(0, 5),
        id: meme.uuid,
      };
    });
  };

  // empty meme queue
  const emptyMemeQueue = () => {
    dispatch({ type: 'EMPTY_MEME_QUEUE' });
  };

  return {
    addMeme,
    addSearchTag,
    currentMeme,
    emptyMemeQueue,
    getMemeData,
    isDataPublishable,
    removeMeme,
    removeSearchTag,
    selectedPhotos,
    setCurrentMeme,
    toggleIsSelected,
  };
};

const createInitialState = (initialState: InitialState) => {
  const transformedImageData: State[] = [];
  if (initialState) {
    const { images, tags, searchTags } = initialState;

    images.forEach((image) => {
      transformedImageData.push({
        isValid: false,
        local: image.local,
        searchTags,
        status: 'initial',
        tags,
        uuid: image.uuid,
      });
    });
  }

  return {
    selectedPhotos: transformedImageData,
    currentMeme: transformedImageData[0],
  };
};

const reducer = (
  state: { selectedPhotos: State[]; currentMeme: State },
  action: Action
) => {
  const { type } = action;
  switch (type) {
    case 'ADD':
      return {
        ...state,
        selectedPhotos: [...state.selectedPhotos, ...action.data],
      };
    case 'REMOVE': {
      const indexToRemove = state.selectedPhotos.findIndex(
        (item) => item.uuid == action.key
      );
      return {
        ...state,
        selectedPhotos: state.selectedPhotos.filter(
          (photo) => photo.uuid !== action.key
        ),
        currentMeme:
          indexToRemove !== 0
            ? state.selectedPhotos[indexToRemove - 1]
            : state.selectedPhotos[indexToRemove + 1],
      };
    }
    case 'SET_CURRENT':
      return { ...state, currentMeme: action.meme };
    case 'TOGGLE': {
      const { id, memeId, isMaxOne } = action;
      const updatedPhotos = state.selectedPhotos.map((meme) => {
        if (meme.uuid !== memeId) {
          return meme;
        }
        const updatedTags = meme.tags.map((tag) => {
          const isOne = tag.selectMax === 1;
          let updatedSeeds = [] as Seed[];
          if (isMaxOne && isOne) {
            updatedSeeds = tag.seeds.map((seed) => {
              return {
                ...seed,
                isSelected: seed.id === id ? !seed.isSelected : false,
              };
            });
          } else {
            updatedSeeds = tag.seeds.map((seed) => {
              return {
                ...seed,
                isSelected: seed.id === id ? !seed.isSelected : seed.isSelected,
              };
            });
          }
          return { ...tag, seeds: updatedSeeds };
        });
        const isValid = updatedTags.every((tag) => {
          const selectedSeedsLength = tag.seeds.filter(
            (seed) => seed.isSelected
          ).length;
          return selectedSeedsLength >= tag.selectMin;
        });
        return { ...meme, tags: updatedTags, isValid };
      });
      return { ...state, selectedPhotos: updatedPhotos };
    }

    case 'ADD_SEARCH_TAG': {
      const { memeId, tags } = action;
      return {
        ...state,
        selectedPhotos: state.selectedPhotos.map((meme) => {
          if (meme.uuid !== memeId) {
            return meme;
          }
          return {
            ...meme,
            searchTags: tags,
          };
        }),
        currentMeme: { ...state.currentMeme, searchTags: tags },
      };
    }
    case 'REMOVE_SEARCH_TAG': {
      const { memeId, tag } = action;
      return {
        ...state,
        selectedPhotos: state.selectedPhotos.map((meme) => {
          if (meme.uuid !== memeId) {
            return meme;
          }
          return {
            ...meme,
            searchTags: meme.searchTags.filter((item) => item.id !== tag.id),
          };
        }),
        currentMeme: {
          ...state.currentMeme,
          searchTags: state.currentMeme.searchTags.filter(
            (item) => item.id !== tag.id
          ),
        },
      };
    }
    case 'EMPTY_MEME_QUEUE':
      return {
        ...state,
        selectedPhotos: [],
      };

    default:
      return state;
  }
};

export { useSelectedMemes };
