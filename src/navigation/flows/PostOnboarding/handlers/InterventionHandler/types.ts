import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { Dispatch, SetStateAction } from 'react';
import { PaymentSuccessModalData } from '../../types';

export type FirestoreQuery =
  FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;
export type Props = {
  setPaymentSuccessData: Dispatch<SetStateAction<PaymentSuccessModalData>>;
};
