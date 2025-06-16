import { useQueryClient } from '@providers';
import { Compliment } from '@types';
import { SectionType } from '../types';
import { ComplimentItemData, LocalComplimentData } from '@hooks';
import { QueryKeyGenerator } from '@utils';

const useUpdateComplimentData = () => {
  const queryClient = useQueryClient();
  const updateComplimentData = (compliment: Omit<Compliment, 'message'>) => {
    const localComplimentData = queryClient.getQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData()
    );
    if (!localComplimentData) return;
    const updatedMap = new Map<SectionType, ComplimentItemData>(
      localComplimentData.complimentableSections
    );
    const currentCompliment = localComplimentData.currentCompliment;
    if (!currentCompliment) return;
    const selectedSection = localComplimentData.currentCompliment.id;
    const updatedCompliment: ComplimentItemData = {
      ...currentCompliment,
      complimentData: {
        ...compliment,
        message: currentCompliment.complimentDraft,
      },
    };
    updatedMap.set(selectedSection, updatedCompliment);
    queryClient.setQueryData(
      QueryKeyGenerator.LocalComplimentData(),
      (prev: LocalComplimentData) => {
        return {
          ...prev,
          complimentableSections: updatedMap,
          currentCompliment: updatedCompliment,
        };
      }
    );
  };
  return {
    updateComplimentData,
  };
};

export default useUpdateComplimentData;
