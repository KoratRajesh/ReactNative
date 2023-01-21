import { Children } from 'react';
import { View } from 'react-native';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

// TODO: Delete when gap support is available.
const BidirectionalGapContainer = ({
  gap = dimensions[4],
  children,
  style,
}: Props) => {
  const gapStyle = { marginBottom: gap, marginRight: gap };

  const renderedChildren = Children.map(children, (child) => {
    return <View style={gapStyle}>{child}</View>;
  });

  return <View style={[styles.wrapper, style]}>{renderedChildren}</View>;
};

export default BidirectionalGapContainer;
