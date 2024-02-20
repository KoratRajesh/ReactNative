import { Fragment } from 'react';
import { View, Pressable } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';
import type { Props } from './types';

const TabBar = ({ selectedTab, setSelectedTab, tabs }: Props) => {
  const renderedTabs = tabs.map((tab, index) => {
    const isLast = index === tabs.length - 1;
    const isSelected = tab === selectedTab;
    return (
      <Fragment key={tab}>
        <Pressable
          style={[styles.item, isSelected ? styles.borderStyles : null]}
          onPress={() => setSelectedTab(tab)}
        >
          <StyledText style={styles.tabText} variant="h4">
            {tab}
          </StyledText>
        </Pressable>
        <Show when={!isLast}>
          <View style={styles.divider} />
        </Show>
      </Fragment>
    );
  });
  return <View style={styles.wrapper}>{renderedTabs}</View>;
};

export default TabBar;
