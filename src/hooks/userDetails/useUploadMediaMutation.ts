import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { Logger } from '@utils';
import { uploadImageToServer } from '@api/media-server';
import { useAuth } from '@hooks/auth';
import { useFetchInitData } from '@hooks';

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

  const { data: awsUploadSources } = useFetchInitData({
    select: (data) => data.awsUploadSources,
  });
  if (!token) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ filePath, uploadToMsServer }) => {
      const uploadToS3Server = awsUploadSources
        ? awsUploadSources['pose_verification']
        : false;
      return await uploadImageToServer({
        authToken: token,
        filePath,
        type: 'USER_PIC',
        uploadToMsServer,
        uploadToS3Server,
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
