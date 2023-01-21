import { Children, cloneElement, isValidElement } from 'react';
import { View } from 'react-native';

import { dimensions } from '@foundation';

import { Props } from './types';

const Stack = ({
  children,
  style,
  direction = 'column',
  gap = dimensions[0],
  ...props
}: Props) => {
  const renderedChildren: JSX.Element[] = [];
  const gapStyle = {
    height: direction === 'column' || direction === 'column-reverse' ? gap : 0,
    width: direction === 'row' || direction === 'row-reverse' ? gap : 0,
  };

  Children.forEach(children, (child, index) => {
    if (isValidElement(child)) {
      /**
       * Only push gap elements if gap is non-zero and if there is atleast 1 rendered
       * element before the current element
       */
      if (index !== 0 && gap !== 0 && renderedChildren.length > 0) {
        const key = `bullet-${index}`;
        renderedChildren.push(<View key={key} style={gapStyle} />);
      }

      renderedChildren.push(cloneElement(child, { key: index }));
    }
  });

  return (
    <View style={[style, { flexDirection: direction }]} {...props}>
      {renderedChildren}
    </View>
  );
};

export default Stack;
