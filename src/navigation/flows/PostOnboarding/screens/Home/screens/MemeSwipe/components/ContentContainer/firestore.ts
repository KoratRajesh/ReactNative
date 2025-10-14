import firestore from '@react-native-firebase/firestore';
import { Logger } from '@utils';

export const getSnapShotQuery = (userId: number | undefined) => {
  try {
    return firestore().collection('user_widget_states').doc(userId?.toString());
  } catch (error) {
    Logger.error({
      error: error as Error,
    });
  }
};
