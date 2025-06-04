import { ExpoLivenessDetectionView } from '@_schmoozedating/expo-liveness-detection';
import { Props } from './types';

const LivenessView = ({ sessionId, handleError, handleSuccess }: Props) => {
  return (
    <ExpoLivenessDetectionView
      awsRegion="ap-south-1"
      disableStartView={!false}
      sessionId={sessionId}
      style={{ flex: 1 }}
      onError={(event) => handleError(event?.nativeEvent?.error)}
      onSuccess={(event) => handleSuccess(event?.nativeEvent?.sessionId)}
    />
  );
};

export default LivenessView;
