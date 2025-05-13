import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

export type MatchProfileInfo = {
  userId: number;
  name: string;
  photoUrl: string;
};

const useMatchFeedbackNudge = () => {
  const queryClient = useQueryClient();
  const queryKey = QueryKeyGenerator.MatchProfileSchmoozed();

  const matchFeedbackNudgeData: MatchProfileInfo | null =
    queryClient.getQueryData<MatchProfileInfo>(queryKey) ?? null;

  const resetMatchFeedbackNudge = () => {
    queryClient.removeQueries({ queryKey });
  };

  const setMatchFeedbackNudge = (data: MatchProfileInfo) => {
    queryClient.setQueryData(queryKey, data);
  };

  return {
    matchFeedbackNudgeData,
    resetMatchFeedbackNudge,
    setMatchFeedbackNudge,
  };
};

export default useMatchFeedbackNudge;
