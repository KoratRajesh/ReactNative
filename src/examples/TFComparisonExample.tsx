import '@tensorflow/tfjs-react-native';

import * as tf from '@tensorflow/tfjs';

import { View } from 'react-native';
import { useEffect } from 'react';

const TFComparisonExample = () => {
  useEffect(() => {
    tf.ready().then(() => {
      console.log('tf is ready');
    });
  }, []);
  return <View></View>;
};

export default TFComparisonExample;
