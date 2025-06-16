import type { UseQueryOptions } from '@tanstack/react-query';
import type { SnakeCasedPropertiesDeep } from 'type-fest';

export type RecentlySharedUser = {
  externalShareMeta: {
    contactName: string;
    contactNo: string;
    sharePlatformId: number;
  };
  internalShareMeta: {
    profilePhoto: string;
    shareWithUserId: number;
    userName: string;
  };
  shareType: 'internal' | 'external';
  updatedAt: number;
  userId: number;
};

export type RecentlySharedUserRaw =
  SnakeCasedPropertiesDeep<RecentlySharedUser>;

export type QueryData = RecentlySharedUser[];
export interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}
