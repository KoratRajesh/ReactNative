import { InsightFilter } from '../PiFiltersList/types';

export interface Props {
  tabTitle: InsightFilter;
  isInFocus: boolean;
  onPressInfo: () => void;
  onPressSeePreview: () => void;
}
