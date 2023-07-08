import { Tag } from '@types';
import { useReducer } from 'react';

export type State = {
  local: string;
  tags: Tag[];
  status: 'loading' | 'success' | 'failure' | 'initial';
  uuid: string;
};

export type InitialState = {
  images: {
    local: string;
    uuid: string;
  }[];
  tags: Tag[];
};

type Action =
  | { type: 'ADD'; data: State }
  | { type: 'REMOVE'; key: string }
  | { type: 'TOGGLE'; id: number; memeId: string }
  | { type: 'SET_CURRENT'; meme: State };

const useSelectedMemes = (initialState: InitialState) => {
  const [{ selectedPhotos, currentMeme }, dispatch] = useReducer(
    reducer,
    [],
    () => createInitialState(initialState)
  );
  const setCurrentMeme = (meme: State) => {
    console.log(meme.uuid);
    dispatch({ type: 'SET_CURRENT', meme });
  };
  const addMeme = (data: State) => {
    dispatch({ type: 'ADD', data });
  };

  const removeMeme = (key: string) => {
    dispatch({ type: 'REMOVE', key });
  };

  const toggleIsSelected = (id: number, memeId: string) => {
    dispatch({ type: 'TOGGLE', id, memeId });
  };

  return {
    addMeme,
    removeMeme,
    selectedPhotos,
    setCurrentMeme,
    toggleIsSelected,
    currentMeme,
  };
};

const createInitialState = (initialState: InitialState) => {
  const transformedImageData: State[] = [];
  if (initialState) {
    const { images, tags } = initialState;

    images.forEach((image) => {
      transformedImageData.push({
        local: image.local,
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
        selectedPhotos: [...state.selectedPhotos, action.data],
      };
    case 'REMOVE':
      return {
        ...state,
        selectedPhotos: state.selectedPhotos.filter(
          (photo) => photo.uuid !== action.key
        ),
      };
    case 'SET_CURRENT':
      return { ...state, currentMeme: action.meme };
    case 'TOGGLE': {
      const { id, memeId } = action;
      const updatedPhotos = state.selectedPhotos.map((meme) => {
        return {
          ...meme,
          tags:
            meme.uuid === memeId
              ? meme.tags.map((tag) => {
                  return {
                    ...tag,
                    seeds: tag.seeds.map((seed) => {
                      return {
                        ...seed,
                        isSelected:
                          seed.id === id ? !seed.isSelected : seed.isSelected,
                      };
                    }),
                  };
                })
              : meme.tags,
        };
      });
      return { ...state, selectedPhotos: updatedPhotos };
    }
    default:
      return state;
  }
};

export { useSelectedMemes };
