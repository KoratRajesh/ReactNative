import { Component } from 'react';
import Animated from 'react-native-reanimated';

import { StyledText, StyledTextProps } from '@components/StyledText';

class StyledTextWrapper extends Component<StyledTextProps> {
  constructor(props: StyledTextProps) {
    super(props);
  }
  render() {
    return <StyledText {...this.props} />;
  }
}

const AnimatedStyledText = Animated.createAnimatedComponent(StyledTextWrapper);

export { AnimatedStyledText };
