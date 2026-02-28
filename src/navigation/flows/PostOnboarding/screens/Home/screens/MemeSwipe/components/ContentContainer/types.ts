import { ImageStyle } from '@d11/react-native-fast-image';
import { MemeSwipeableItem } from '@types';
import { StyleProp } from 'react-native';
import { CamelCasedPropertiesDeep } from 'type-fest';

export type Props = {
  onLongPress: (item: MemeSwipeableItem) => void;
  onTapHandleName: (item: MemeSwipeableItem) => void;
  residualTime: React.MutableRefObject<number>;
  trackingTime: React.MutableRefObject<Date>;
  closeOptionsBottomSheet: () => void;
};

export enum actionTypeEnum {
  MEME_SWIPE = 'MEME_SWIPE',
  DEEPLINK = 'DEEPLINK',
  OPEN_FIRST_PROFILE_MODAL = 'OPEN_FIRST_PROFILE_MODAL',
  OPEN_AI_PRODUCT_COPILOT_MODAL = 'OPEN_AI_PRODUCT_COPILOT_MODAL',
  OPEN_FREE_PRODUCT_MODAL = 'OPEN_FREE_PRODUCT_MODAL',
}
export type Action =
  | {
      type: actionTypeEnum.OPEN_FIRST_PROFILE_MODAL;
      data?: FirstProfileModalDataRaw;
      url?: null;
    }
  | {
      type: actionTypeEnum.OPEN_AI_PRODUCT_COPILOT_MODAL;
      data?: AiProductCopilotModalDataRaw;
      url?: null;
    }
  | {
      type: actionTypeEnum.OPEN_FREE_PRODUCT_MODAL;
      data?: FreeProductModalDataRaw;
      url?: null;
    }
  | {
      type: actionTypeEnum.MEME_SWIPE;
      data?: null;
      url?: null;
    }
  | {
      type: actionTypeEnum.DEEPLINK;
      data?: null;
      url: string;
    };
type ProgressMeta = {
  initial: number;
  final: number;
  step: number;
  current: number;
  on_change_action: {
    type: actionTypeEnum;
  };
};
export type ProgressMetaCamelCase = CamelCasedPropertiesDeep<ProgressMeta>;
export type HeaderDataPropsRaw = {
  title: string;
  subtitle: string;
  type: string;
  priority: number;
  images: string[];
  image_icon?: string;
  progress_meta?: ProgressMeta;
  action?: Action;
};
export type HeaderDataProps = CamelCasedPropertiesDeep<HeaderDataPropsRaw>;
export type MediaType = 'IMAGE' | 'LOTTIE';
export type Media = {
  type: MediaType;
  url: string;
};

export type FirstProfileModalDataRaw = {
  title: string;
  subtitle: string;
  cta: {
    text: string;
    action?: Action;
  };
  image_left?: string;
  image_right?: string;
  media?: Media;
  progress_meta?: ProgressMeta;
};
export type FirstProfileModalData =
  CamelCasedPropertiesDeep<FirstProfileModalDataRaw>;

export type AiProductCopilotModalDataRaw = {
  title: string;
  media: Media;
};
export type AiProductCopilotModalData =
  CamelCasedPropertiesDeep<AiProductCopilotModalDataRaw>;

export type FreeProductModalDataRaw = {
  generic_header_image: {
    url: string;
    style?: StyleProp<ImageStyle>;
  };
  profile_section: {
    title: string;
    subtitle: string;
    image: string;
    productIcon: string;
  };
  title: string;
  subtitle: string;
  info?: {
    title: string;
    icon: string;
  };
  button?: {
    title?: string;
    icon?: string;
    action?: Action;
  };
};

export type FreeProductModalData =
  CamelCasedPropertiesDeep<FreeProductModalDataRaw>;

export const ReligionState = { selected: '' };
