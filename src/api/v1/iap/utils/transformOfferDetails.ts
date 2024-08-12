import { OfferSignatureResponse, OfferSignatureResponseRaw } from '../types';

const transformOfferDetails = (
  offerDetails: OfferSignatureResponseRaw
): OfferSignatureResponse => {
  const transformedData: OfferSignatureResponse['data']['signatureDetails'] =
    {};
  for (const key in offerDetails.data.signature_details) {
    const { key_id, nonce, signature, timestamp } =
      offerDetails.data.signature_details[key];
    transformedData[key] = {
      keyId: key_id,
      nonce,
      signature,
      timestamp,
    };
  }
  return {
    success: offerDetails.success,
    data: {
      signatureDetails: transformedData,
    },
  };
};
export default transformOfferDetails;
