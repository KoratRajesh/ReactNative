import type { SHAREABLE_PLATFORM_LIST } from '@hooks';

export interface Props {
  insightId: number;

  contentUrl: string;

  onPlatformPress: () => void;
  onCopyPress: () => void;
}

export type PlatformList = Array<
  | typeof SHAREABLE_PLATFORM_LIST[number]
  | {
      id: null;
      name: 'Download';
      packageName: null;
      iosPackageName: null;
    }
  | {
      id: null;
      name: 'Bookmark';
      packageName: null;
      iosPackageName: null;
    }
  | {
      id: null;
      name: 'Copy';
      packageName: null;
      iosPackageName: null;
    }
>;
