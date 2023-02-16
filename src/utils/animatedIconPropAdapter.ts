import {
  createAnimatedPropAdapter,
  processColor,
} from 'react-native-reanimated';

const animatedIconPropAdapter = createAnimatedPropAdapter(
  (props: Record<'fill' | 'stroke', string | number | any>) => {
    if (Object.keys(props).includes('fill')) {
      props.fill = { type: 0, payload: processColor(props.fill) };
    }
    if (Object.keys(props).includes('stroke')) {
      props.stroke = { type: 0, payload: processColor(props.stroke) };
    }
  },
  ['fill', 'stroke']
);

export default animatedIconPropAdapter;
