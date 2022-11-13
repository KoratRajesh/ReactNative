import { Component } from 'react';
import Animated from 'react-native-reanimated';

import { StyledText } from './StyledText';
import { Props } from './types';

class StyledTextWrapper extends Component<Props> {
  constructor(props: Props) {
    super(props);
  }
  render() {
    return <StyledText {...this.props} />;
  }
}

const AnimatedStyledText = Animated.createAnimatedComponent(StyledTextWrapper);

export { AnimatedStyledText };
