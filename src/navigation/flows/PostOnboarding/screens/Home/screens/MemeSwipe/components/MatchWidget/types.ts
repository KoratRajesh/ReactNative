import { MutableRefObject } from 'react';

interface Props {
  outOfMemes: boolean;
  swipeRef: MutableRefObject<number>;
}

interface MatchImagesWidgetProps {
  textCase: string;
  uri1: string;
  uri2?: string;
  isLocked1?: boolean;
  isLocked2?: boolean;
}

interface TemplateSingleIconWidgetProps {
  textCase: string;
  icon: string;
}

export { Props, MatchImagesWidgetProps, TemplateSingleIconWidgetProps };
