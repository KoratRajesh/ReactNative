interface Args<R> {
  mutationFn: () => Promise<R>;
  retries?: number;
  retryDelay?: number | ((attempt: number) => number);
}

/**
 * @description
 * Wraps the mutation/async function that is only needed to fire once and does not need to
 * provide mutation status info. The wrapper will also enable retries if the mutation
 * operation fails.
 */
const useFireAndForgetMutation = <R>({
  mutationFn,
  retries = 3,
  retryDelay = (attempt) => attempt * 1000,
}: Args<R>) => {
  /**
   * Recursively performs the mutation if the mutation fails. The maximum depth of
   * recursion is dependent on the value of `retryDelay` passed in the argument object.
   */
  const mutateTillEnd = async (attempt: number): Promise<R> => {
    try {
      // Delays the mutation according to the delay value if the attempt is subscequent.
      await new Promise((resolve) => {
        let delay = 0;
        if (attempt > 0) {
          delay =
            typeof retryDelay === 'number' ? retryDelay : retryDelay(attempt);
        }

        setTimeout(resolve, delay);
      });

      // Ideal Case: Perform the mutation without any failure and return result.
      const mutationResult = await mutationFn();
      return mutationResult;
    } catch (error) {
      /**
       * Failure Case: Retry performing the mutation if further attempts are available.
       * Otherwise, return the failed result from the mutation.
       */
      if (attempt < retries - 1) {
        const mutationRetryResult = await mutateTillEnd(attempt + 1);
        return mutationRetryResult;
      } else {
        throw error;
      }
    }
  };

  return {
    mutate: () => mutateTillEnd(0),
  };
};

export { useFireAndForgetMutation };
