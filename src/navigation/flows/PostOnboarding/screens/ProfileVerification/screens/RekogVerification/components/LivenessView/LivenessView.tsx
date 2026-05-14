import { ExpoLivenessDetectionView } from '@_schmoozedating/expo-liveness-detection';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';

const LivenessView = ({ sessionId, handleError, handleSuccess }: Props) => {
  console.log('>>here LivenessView');
  return (
    <View style={styles.wrapper}>
      <ExpoLivenessDetectionView
        awsRegion="ap-south-1"
        disableStartView={!false}
        sessionId={sessionId}
        style={styles.wrapper}
        onError={(event) => {
          console.log('>>liveness error', event?.nativeEvent.error);
          handleError(event?.nativeEvent.error);
        }}
        onSuccess={(event) => {
          console.log('>>liveness success', event?.nativeEvent.sessionId);
          handleSuccess(event?.nativeEvent.sessionId);
        }}
      />
      <View style={styles.topView} />
    </View>
  );
};

export default LivenessView;
