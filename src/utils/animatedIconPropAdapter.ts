import {
  createAnimatedPropAdapter,
  processColor,
} from 'react-native-reanimated';

const animatedIconPropAdapter = createAnimatedPropAdapter(
  (props) => {
    if (props?.fill) {
      props.fill = processColor(props.fill);
    }
    if (props?.stroke) {
      props.stroke = processColor(props.stroke);
    }
  },
  ['fill', 'stroke']
);

export default animatedIconPropAdapter;
