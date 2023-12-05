import { uploadImageToServer } from '@api/media-server';
import { useAuth } from '@hooks/auth';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Logger } from '@utils';

type UploadToMsServer = typeof uploadImageToServer;
type ApiReturnType = ReturnType<UploadToMsServer>;
type ApiParams = Parameters<UploadToMsServer>[0];

type Options = Omit<
  UseMutationOptions<
    Awaited<ApiReturnType>,
    unknown,
    Omit<ApiParams, 'type' | 'authToken'>
  >,
  'mutationFn'
>;
const useUploadMediaMutation = ({ onError, ...options }: Options) => {
  const token = useAuth((auth) => auth.token);
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ filePath, uploadToMsServer }) => {
      return uploadImageToServer({
        authToken: token,
        filePath,
        type: 'USER_PIC',
        uploadToMsServer,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: 3,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useUploadMediaMutation;
