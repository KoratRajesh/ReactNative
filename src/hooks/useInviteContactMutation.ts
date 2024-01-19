import { sendInviteToContact } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger, QueryKeyGenerator } from '@utils';
import { Suggestions } from './useContactsDiscoveryQuery';

type InviteContactApi = typeof sendInviteToContact;
type ApiParams = Parameters<InviteContactApi>[0];
type ApiReturnType = ReturnType<InviteContactApi>;

interface MutationArgs {
  contact: ApiParams['contact'];
  isRemind: ApiParams['isRemind'];
}

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInviteContactMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ contact, isRemind }) => {
      return sendInviteToContact({
        authToken: token,
        contact,
        isRemind,
      });
    },
    onMutate: (variables) => {
      queryClient.setQueryData(
        QueryKeyGenerator.ContactSuggestions(),
        (prev: Suggestions) => {
          return {
            ...prev,
            contacts: prev.contacts?.map((contact) => {
              return {
                ...contact,
                inviteSent:
                  variables.contact.fullName === contact.fullName
                    ? true
                    : contact.inviteSent,
              };
            }),
          };
        }
      );
    },
    onSuccess: (data) => {
      return data;
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }

      Logger.error({ error: error as Error });
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useInviteContactMutation;
