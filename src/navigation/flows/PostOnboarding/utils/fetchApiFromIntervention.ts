import {
  useFetchAvailableItems,
  // useFetchOfferProducts,
  useFetchReferralCard,
} from '@hooks';

type InterventionApiParams = {
  api_type: string;
  fetch_api: boolean;
};
/**
 * Custom hook to fetch API data based on intervention API parameters.
 */
const useFetchApiFromIntervention = () => {
  // Fetch available items data
  const { refetch: refetchAvailableItems } = useFetchAvailableItems();

  // Fetch referral card data
  const { refetch: refetchReferralCard } = useFetchReferralCard({
    enabled: false,
  });

  // Fetch discouts data
  // const { refetch: refetchDiscounts } = useFetchOfferProducts();

  /**
   * Fetch API data based on intervention API parameters.
   * @param {Object} params - The intervention API parameters.
   * @param {string} params.api_type - The type of API to fetch.
   * @param {boolean} params.fetch_api - Whether to fetch the API or not.
   */
  const fetchApiFromIntervention = ({
    api_type,
    fetch_api,
  }: InterventionApiParams) => {
    if (!fetch_api || !api_type) return;

    // Perform different actions based on the API type
    switch (api_type) {
      case 'PURCHASED_ITEMS_AVAILABLE':
        refetchAvailableItems();
        break;
      case 'REFERRAL_CARD_ME':
        refetchReferralCard();
        break;
      case 'DISCOUNTED_PRODUCTS_API':
        // refetchDiscounts();
        break;
      default:
        break;
    }
  };

  return { fetchApiFromIntervention };
};

export default useFetchApiFromIntervention;
