import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchCountryCodes } from '@api/v1/users/welcome';

type FetchCountryCodeApi = typeof fetchCountryCodes;
type ApiParams = Parameters<FetchCountryCodeApi>[0];
type ApiReturnType = ReturnType<FetchCountryCodeApi>;

type MutationArgs = Omit<ApiParams, 'abortSignal'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useFetchCountryCodeMutation = ({ ...options }: Options = {}) => {
  const fetchCountryCodeMutation = useMutation({
    mutationFn: ({ deviceKey, phoneNumber, platform }) => {
      return fetchCountryCodes({ deviceKey, phoneNumber, platform });
    },
    ...options,
  });

  return fetchCountryCodeMutation;
};

export default useFetchCountryCodeMutation;
