import { useFetchInitData } from '@hooks';
import { useQueryClient } from '@providers';
import { InitData } from '@types';
import { QueryKeyGenerator } from '@utils';

export type MatchProfileInfo = {
  userId: number;
  name: string;
  photoUrl: string;
  itsSchmooze: boolean;
};

export type MatchFeedbackNudgeData = {
  profile?: MatchProfileInfo;
  currentReactionPosition: number;
  lastFeedbackPosition?: number;
  submitFeedbackCount?: number;
  shownModalUserId?: number;
};

const useMatchFeedbackNudge = () => {
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => ({
      remainingMatchFeedbackCount:
        data.matchFeedbackConfig.remainingMatchFeedbackCount,
      isMatchFeedbackEnabled: data.matchFeedbackConfig.isMatchFeedbackEnabled,
      matchFeedbackStartingPosition:
        data.matchFeedbackConfig.matchFeedbackStartingPosition,
      matchFeedbackMinimumSpacing:
        data.matchFeedbackConfig.matchFeedbackMinimumSpacing,
    }),
  });

  const queryClient = useQueryClient();
  const queryKey = QueryKeyGenerator.MatchProfileSchmoozed();

  const matchFeedbackNudgeData =
    queryClient.getQueryData<MatchFeedbackNudgeData>(queryKey) ?? null;

  const setMatchFeedbackNudge = (profile: MatchProfileInfo) => {
    if (!userAppConfig) return;
    const {
      isMatchFeedbackEnabled,
      remainingMatchFeedbackCount,
      matchFeedbackMinimumSpacing,
      matchFeedbackStartingPosition,
    } = userAppConfig;

    const current = queryClient.getQueryData<MatchFeedbackNudgeData>(queryKey);
    if (
      !isMatchFeedbackEnabled ||
      remainingMatchFeedbackCount <= 0 ||
      (current?.submitFeedbackCount ?? 0) > 2
    ) {
      queryClient.removeQueries({ queryKey });
      return;
    }

    const currentReactionPosition = (current?.currentReactionPosition ?? 0) + 1;
    const lastFeedbackPosition = current?.lastFeedbackPosition;

    const hasMinSpacing =
      lastFeedbackPosition !== undefined &&
      matchFeedbackMinimumSpacing > 0 &&
      currentReactionPosition - lastFeedbackPosition >
        matchFeedbackMinimumSpacing;
    const hasReachedStart =
      matchFeedbackStartingPosition > 0 &&
      currentReactionPosition >= matchFeedbackStartingPosition;

    if (
      (lastFeedbackPosition && hasMinSpacing) ||
      (!lastFeedbackPosition && hasReachedStart)
    ) {
      queryClient.setQueryData<MatchFeedbackNudgeData>(queryKey, {
        ...current,
        profile: profile.itsSchmooze ? profile : current?.profile,
        currentReactionPosition,
      });
    } else {
      queryClient.setQueryData<MatchFeedbackNudgeData>(queryKey, {
        ...current,
        currentReactionPosition,
      });
    }
  };

  const submitFeedback = () => {
    const current = queryClient.getQueryData<MatchFeedbackNudgeData>(queryKey);
    if (!current) return;
    queryClient.setQueryData<MatchFeedbackNudgeData>(queryKey, {
      ...current,
      submitFeedbackCount: (current.submitFeedbackCount ?? 0) + 1,
    });
  };

  const setShownModalUserId = () => {
    const current = queryClient.getQueryData<MatchFeedbackNudgeData>(queryKey);
    if (!current) return;
    queryClient.setQueryData<MatchFeedbackNudgeData>(queryKey, {
      ...current,
      shownModalUserId: current.profile?.userId,
    });
  };

  const updateRemainingCount = () => {
    queryClient.setQueryData(
      QueryKeyGenerator.InitData(),
      (initData: InitData) => {
        if (!initData?.matchFeedbackConfig) return initData;
        const currentCount =
          initData.matchFeedbackConfig.remainingMatchFeedbackCount ?? 0;
        return {
          ...initData,
          matchFeedbackConfig: {
            ...initData.matchFeedbackConfig,
            remainingMatchFeedbackCount: Math.max(currentCount - 1, 0),
          },
        };
      }
    );
    const current = queryClient.getQueryData<MatchFeedbackNudgeData>(queryKey);
    if (!current) return;
    queryClient.setQueryData<MatchFeedbackNudgeData>(queryKey, {
      ...current,
      lastFeedbackPosition: current.currentReactionPosition,
    });
  };

  return {
    matchFeedbackNudgeData,
    setMatchFeedbackNudge,
    updateRemainingCount,
    submitFeedback,
    setShownModalUserId,
  };
};

export default useMatchFeedbackNudge;
