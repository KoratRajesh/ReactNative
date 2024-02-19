import { Dispatch, SetStateAction } from 'react';
import { ITab } from '../../types';

export type Props = {
  tabs: ITab[];
  selectedTab: ITab;
  setSelectedTab: Dispatch<SetStateAction<ITab>>;
};
