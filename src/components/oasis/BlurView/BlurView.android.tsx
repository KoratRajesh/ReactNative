import { StyleProp, View, ViewStyle } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const BlurView = ({ style, ...props }: Props) => {
  let wrapperStyle: StyleProp<ViewStyle> = [styles.wrapper];
  if (Array.isArray(style)) {
    wrapperStyle = [...wrapperStyle, ...style];
  } else {
    wrapperStyle.push(style);
  }

  return <View style={wrapperStyle} {...props} />;
};

export default BlurView;
