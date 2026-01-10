import { fetchAvailableItems, sendPoke } from '@api';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import useToPokeProfiles, {
  ToPokeProfilesQueryData,
} from './useToPokeProfiles';

import { queryClient } from '@providers';
import { useAuth } from '../auth';

type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;
type SendPokeApi = typeof sendPoke;
type ApiParams = Parameters<SendPokeApi>[0];
type ApiReturnType = ReturnType<SendPokeApi>;

type MutationArgs = ApiParams;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useSendPoke = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options = {}) => {
  const { mutate: mutateInitData } = useInitDataMutation();
  const { data: initData } = useFetchInitData();
  const authToken = useAuth((auth) => auth.token);
  const { refetch: refetchPokeProfiles } = useToPokeProfiles();
  const sendPokeMutation = useMutation({
    mutationFn: ({ otherUserId, pokeNote, isHidden }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return sendPoke({
        otherUserId,
        pokeNote,
        isHidden,
      });
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error, variables, context) => {
      Logger.error({
        error: new Error(
          `Failed to send poke to user ${variables.otherUserId}`
        ),
      });
      onError?.(error, variables, context);
    },
    onSuccess: (data, variables, context) => {
      const queryKey = QueryKeyGenerator.PokeProfiles();
      const cachedData =
        queryClient.getQueryData<ToPokeProfilesQueryData>(queryKey);
      const filterList = (cachedData?.suggestions || []).filter(
        (item) => item?.otherUserProfile?.userId !== variables.otherUserId
      );
      const count =
        cachedData?.totalPokeSuggestionCount &&
        cachedData?.totalPokeSuggestionCount > 0
          ? cachedData?.totalPokeSuggestionCount - 1
          : 0;
      queryClient.setQueryData(queryKey, {
        ...cachedData,
        suggestions: filterList,
        totalPokeSuggestionCount: count,
      });
      if (filterList.length <= 3) {
        refetchPokeProfiles();
      }
      if (filterList.length === 0) {
        mutateInitData({
          poke: {
            ...(initData?.userAppConfig?.poke || {}),
            showPokeNotificationNudge: true,
          },
        });
      }

      // queryClient.setQueryData(queryKey, filterList);
      //this is very bad practice todo amir migrate it
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse['data'] | undefined) => {
          if (!oldData) return data;
          const itemsAllocated = {
            ...oldData.itemsAllocated,
            shortcutProfile:
              data.itemsAllocated?.shortcutProfile >= 0
                ? data.itemsAllocated?.shortcutProfile
                : oldData.itemsAllocated?.shortcutProfile,
            compliment:
              data.itemsAllocated?.compliment >= 0
                ? data.itemsAllocated?.compliment
                : oldData.itemsAllocated?.compliment,
            superlike:
              data.itemsAllocated?.superlike >= 0
                ? data.itemsAllocated?.superlike
                : oldData.itemsAllocated?.superlike,
            twoXMemes:
              data.itemsAllocated?.twoXMemes >= 0
                ? data.itemsAllocated?.twoXMemes
                : oldData.itemsAllocated?.twoXMemes,
            readReceipt:
              data.itemsAllocated?.readReceipt >= 0
                ? data.itemsAllocated?.readReceipt
                : oldData.itemsAllocated?.readReceipt,
            candle:
              data.itemsAllocated?.candle >= 0
                ? data.itemsAllocated?.candle
                : oldData.itemsAllocated?.candle,
            chocolate:
              data.itemsAllocated?.chocolate >= 0
                ? data.itemsAllocated?.chocolate
                : oldData.itemsAllocated?.chocolate,
            crown:
              data.itemsAllocated?.crown >= 0
                ? data.itemsAllocated?.crown
                : oldData.itemsAllocated?.crown,
            notebook:
              data.itemsAllocated?.notebook >= 0
                ? data.itemsAllocated?.notebook
                : oldData.itemsAllocated?.notebook,
            tea:
              data.itemsAllocated?.tea >= 0
                ? data.itemsAllocated?.tea
                : oldData.itemsAllocated?.tea,
            thuglifeSpecs:
              data.itemsAllocated?.thuglifeSpecs >= 0
                ? data.itemsAllocated?.thuglifeSpecs
                : oldData.itemsAllocated?.thuglifeSpecs,
            tissueBox:
              data.itemsAllocated?.tissueBox >= 0
                ? data.itemsAllocated?.tissueBox
                : oldData.itemsAllocated?.tissueBox,
            aiMessage:
              data.itemsAllocated?.aiMessage >= 0
                ? data.itemsAllocated?.aiMessage
                : oldData.itemsAllocated?.aiMessage,
            rose:
              data.itemsAllocated?.rose >= 0
                ? data.itemsAllocated?.rose
                : oldData.itemsAllocated?.rose,
            poke:
              data.itemsAllocated?.poke >= 0
                ? data.itemsAllocated?.poke
                : oldData.itemsAllocated?.poke,
            aiCallSecond:
              data.itemsAllocated?.aiCallSecond >= 0
                ? data.itemsAllocated?.aiCallSecond
                : oldData.itemsAllocated?.aiCallSecond,
            undoSnooze:
              data.itemsAllocated?.undoSnooze >= 0
                ? data.itemsAllocated?.undoSnooze
                : oldData.itemsAllocated?.undoSnooze,
          };
          const itemsAvailable = {
            ...oldData.itemsAvailable,
            shortcutProfile:
              data.itemsAvailable?.shortcutProfile >= 0
                ? data.itemsAvailable?.shortcutProfile
                : oldData.itemsAvailable?.shortcutProfile,
            compliment:
              data.itemsAvailable?.compliment >= 0
                ? data.itemsAvailable?.compliment
                : oldData.itemsAvailable?.compliment,
            superlike:
              data.itemsAvailable?.superlike >= 0
                ? data.itemsAvailable?.superlike
                : oldData.itemsAvailable?.superlike,
            twoXMemes:
              data.itemsAvailable?.twoXMemes >= 0
                ? data.itemsAvailable?.twoXMemes
                : oldData.itemsAvailable?.twoXMemes,
            readReceipt:
              data.itemsAvailable?.readReceipt >= 0
                ? data.itemsAvailable?.readReceipt
                : oldData.itemsAvailable?.readReceipt,
            candle:
              data.itemsAvailable?.candle >= 0
                ? data.itemsAvailable?.candle
                : oldData.itemsAvailable?.candle,
            chocolate:
              data.itemsAvailable?.chocolate >= 0
                ? data.itemsAvailable?.chocolate
                : oldData.itemsAvailable?.chocolate,
            crown:
              data.itemsAvailable?.crown >= 0
                ? data.itemsAvailable?.crown
                : oldData.itemsAvailable?.crown,
            notebook:
              data.itemsAvailable?.notebook >= 0
                ? data.itemsAvailable?.notebook
                : oldData.itemsAvailable?.notebook,
            tea:
              data.itemsAvailable?.tea >= 0
                ? data.itemsAvailable?.tea
                : oldData.itemsAvailable?.tea,
            thuglifeSpecs:
              data.itemsAvailable?.thuglifeSpecs >= 0
                ? data.itemsAvailable?.thuglifeSpecs
                : oldData.itemsAvailable?.thuglifeSpecs,
            tissueBox:
              data.itemsAvailable?.tissueBox >= 0
                ? data.itemsAvailable?.tissueBox
                : oldData.itemsAvailable?.tissueBox,
            aiMessage:
              data.itemsAvailable?.aiMessage >= 0
                ? data.itemsAvailable?.aiMessage
                : oldData.itemsAvailable?.aiMessage,
            rose:
              data.itemsAvailable?.rose >= 0
                ? data.itemsAvailable?.rose
                : oldData.itemsAvailable?.rose,
            poke:
              data.itemsAvailable?.poke >= 0
                ? data.itemsAvailable?.poke
                : oldData.itemsAvailable?.poke,
            aiCallSecond:
              data.itemsAvailable?.aiCallSecond >= 0
                ? data.itemsAvailable?.aiCallSecond
                : oldData.itemsAvailable?.aiCallSecond,
            undoSnooze:
              data.itemsAvailable?.undoSnooze >= 0
                ? data.itemsAvailable?.undoSnooze
                : oldData.itemsAvailable?.undoSnooze,
          };
          const premiumDetails = {
            availableOn: data.premiumDetails?.availableOn
              ? data.premiumDetails?.availableOn
              : oldData.premiumDetails?.availableOn,
            subscriptionEndDate: data.premiumDetails?.subscriptionEndDate
              ? data.premiumDetails?.subscriptionEndDate
              : oldData.premiumDetails?.subscriptionEndDate,
            subscriptionStartDate: data.premiumDetails?.subscriptionStartDate
              ? data.premiumDetails?.subscriptionStartDate
              : oldData.premiumDetails?.subscriptionStartDate,
            validityType: data.premiumDetails?.validityType
              ? data.premiumDetails?.validityType
              : oldData.premiumDetails?.validityType,
            entitlementId: data.premiumDetails?.entitlementId
              ? data.premiumDetails?.entitlementId
              : oldData.premiumDetails?.entitlementId,
            autoRenewEnabled: data.premiumDetails?.autoRenewEnabled
              ? data.premiumDetails?.autoRenewEnabled
              : oldData.premiumDetails?.autoRenewEnabled,
            renewalDate: data.premiumDetails?.renewalDate
              ? data.premiumDetails?.renewalDate
              : oldData.premiumDetails?.renewalDate,
            subscriptionName: data.premiumDetails?.subscriptionName
              ? data.premiumDetails?.subscriptionName
              : oldData.premiumDetails?.subscriptionName,
            skuId: data.premiumDetails?.skuId
              ? data.premiumDetails?.skuId
              : oldData.premiumDetails?.skuId,
            items: data.premiumDetails?.items
              ? data.premiumDetails?.items
              : oldData.premiumDetails?.items,
          };
          const itemsExpireAt = {
            ...(oldData.itemsExpireAt || {}),
          };
          return {
            ...oldData,
            itemsAvailable: itemsAvailable,
            itemsAllocated: itemsAllocated,
            premiumDetails: premiumDetails,
            itemsExpireAt: itemsExpireAt,
          };
        }
      );
      if (!variables.isHidden) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchesTab,
          eventName: 'Poke Sent',
        });
      }
      onSuccess?.(data, variables, context);
    },
    onMutate: (variables) => {
      return onMutate?.(variables);
    },
    ...options,
  });

  return sendPokeMutation;
};

export default useSendPoke;
