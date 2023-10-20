import { ScreenFrame } from '@components';
import { colors } from '@foundation';
import { Text } from 'react-native';
import { Props } from './types';
import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { MemeTagStatus, MemeTaggingData } from '@hooks/ugc/useMemeTaggingData';

const MemeTaggingScreen = ({ route }: Props) => {
  const queryClient = useQueryClient();
  const setInitialTaggingData = useCallback(() => {
    if (route.params.images) {
      const initialMemes = route.params.images.map((image) => ({
        isValid: false,
        local: image,
        status: 'initial' as MemeTagStatus,
        categories: new Map(),
      }));
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData) => {
          return {
            ...previousData,
            ugcMemes: initialMemes,
          };
        }
      );
    }
  }, [queryClient, route.params.images]);

  useEffect(() => {
    setInitialTaggingData();
  }, [setInitialTaggingData]);
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <Text>MemeTaggingScreen</Text>
    </ScreenFrame>
  );
};

export default MemeTaggingScreen;
