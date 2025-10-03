import firestore,{ FirebaseFirestoreTypes } from "@react-native-firebase/firestore";
import { Logger } from "@utils";

export const getSnapShotQuery = (userId: number | undefined) => {
        
    try{
        const query:
        | FirebaseFirestoreTypes.CollectionReference<FirebaseFirestoreTypes.DocumentData>
        | FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
        firestore()
          .collection('user_widget_states')
          .where('user_id', '==', userId || -1)
      return query as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
    }catch(error){
       Logger.error({
        error: error as Error,
       })
    }
  };