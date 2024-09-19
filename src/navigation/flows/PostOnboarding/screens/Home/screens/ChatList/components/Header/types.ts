import { getChatTabs } from '../../tabs';

const tabs = getChatTabs(true);
export type IChatTab = typeof tabs[number];
export interface Props {
  selectedTab?: IChatTab;
  changeSelectedTab?: (value: IChatTab) => void;
}
