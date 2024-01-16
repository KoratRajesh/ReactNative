import { Fragment, useState } from 'react';
import { View, Pressable } from 'react-native';

import { colors } from '@foundation';
import { Show, StyledText } from '@components';

import styles from './styles';

const tabs = ['My profile', 'Memeverse'];

const TabBar = () => {
  const [selectedTab, setSelectedTab] = useState('My profile');
  const borderStyles = {
    borderBottomColor: colors.black,
    borderBottomWidth: 3,
  };

  const renderedTabs = tabs.map((tab, index) => {
    const isLast = index === tabs.length - 1;
    const isSelected = tab === selectedTab;
    return (
      <Fragment key={tab}>
        <Pressable
          style={[styles.item, isSelected ? borderStyles : null]}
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
