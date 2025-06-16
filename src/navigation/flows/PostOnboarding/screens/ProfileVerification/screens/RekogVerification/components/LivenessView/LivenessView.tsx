import { ExpoLivenessDetectionView } from '@_schmoozedating/expo-liveness-detection';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';

const LivenessView = ({ sessionId, handleError, handleSuccess }: Props) => {
  return (
    <View style={styles.wrapper}>
      <ExpoLivenessDetectionView
        awsRegion="ap-south-1"
        disableStartView={!false}
        sessionId={sessionId}
        style={styles.wrapper}
        onError={(event) => handleError(event?.nativeEvent.error)}
        onSuccess={(event) => handleSuccess(event?.nativeEvent.sessionId)}
      />
      <View style={styles.topView} />
    </View>
  );
};

export default LivenessView;
