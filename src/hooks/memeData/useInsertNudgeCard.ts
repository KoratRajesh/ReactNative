import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import { MemeSwipeableItem } from '@types';
import { SwipeableContentQueryData } from './useSwipeableContent';

export const useInsertNudgeCard = () => {
  const client = useQueryClient();

  const insertNudgeCard = useCallback(
    (bucket: string, id: number, insertFirst: boolean) => {
      const card: MemeSwipeableItem = {
        id,
        hasAudio: false,
        meta: '',
        score: 0,
        type: 'image',
        tags: [],
        bucket,
        thumbnailUrl: '',
        blurhash: '',
        contentUrl: '',
        isLastItem: false,
        shareThumbnailUrl: '',
        shareUrl: '',
        isPromo: false,
      };

      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData: SwipeableContentQueryData | undefined) => {
          if (!oldData) return oldData;
          if (oldData.list.some((item) => item.bucket === bucket)) {
            return oldData;
          }
          const updatedList = oldData.list.filter(
            (item) => item.bucket !== bucket
          );
          const insertIndex = insertFirst ? 0 : 1;
          return {
            ...oldData,
            list: [
              ...updatedList.slice(0, insertIndex),
              card,
              ...updatedList.slice(insertIndex),
            ],
          };
        }
      );
    },
    [client]
  );

  return insertNudgeCard;
};
