import { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      cacheTime: 60 * 1000,
      staleTime: 30 * 1000,
    },
  },
});

interface Props {
  children?: ReactNode;
}

const QueryProvider = ({ children }: Props) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const useQueryClient = () => queryClient;

export default QueryProvider;
export { queryClient, useQueryClient };
