import { useQueryClient } from '@providers';
import { Compliment } from '@types';
import { SectionType } from '../types';
import { ComplimentItemData, LocalComplimentData } from '@hooks';
import { QueryKeyGenerator } from '@utils';

const useUpdateComplimentData = () => {
  const queryClient = useQueryClient();
  const updateComplimentData = (
    compliment: Omit<Compliment, 'message'>,
    section: SectionType
  ) => {
    const localComplimentData = queryClient.getQueryData<LocalComplimentData>(
      QueryKeyGenerator.LocalComplimentData()
    );
    if (!localComplimentData) return;
    const updatedMap = new Map<SectionType, ComplimentItemData>(
      localComplimentData.complimentableSections
    );
    const currentCompliment = localComplimentData.currentCompliment;
    const updatedCompliment: ComplimentItemData = {
      ...currentCompliment,
      complimentData: {
        ...compliment,
        message: currentCompliment.complimentDraft,
      },
    };
    if (!currentCompliment) return;
    updatedMap.set(section, updatedCompliment);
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
