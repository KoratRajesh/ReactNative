interface Args<TData, TError, TVariables, TContext> {
  mutationFn: (variables: TVariables) => TData | Promise<TData>;
  retries?: number;
  retryDelay?: number | ((attempt: number) => number);
  onMutate?: (variables: TVariables) => TContext | Promise<TContext>;
  onError?: (error: TError, variables: TVariables, context?: TContext) => void;
}

/**
 * @description
 * Wraps the mutation/async function that is only needed to fire once and does not need to
 * provide mutation status info. The wrapper will also enable retries if the mutation
 * operation fails.
 */
const useFireAndForgetMutation = <TData, TError, TVariables, TContext = null>({
  mutationFn,
  onError,
  onMutate,
  retries = 3,
  retryDelay = (attempt) => attempt * 1000,
}: Args<TData, TError, TVariables, TContext>) => {
  /**
   * Recursively performs the mutation if the mutation fails. The maximum depth of
   * recursion is dependent on the value of `retryDelay` passed in the argument object.
   */
  const mutateTillEnd = async (
    attempt: number,
    variables: TVariables,
    context?: TContext
  ): Promise<TData> => {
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
      const mutationResult = await mutationFn(variables);
      return mutationResult;
    } catch (error) {
      /**
       * Failure Case: Retry performing the mutation if further attempts are available.
       * Otherwise, return the failed result from the mutation.
       */
      if (attempt < retries - 1) {
        const mutationRetryResult = await mutateTillEnd(
          attempt + 1,
          variables,
          context
        );
        return mutationRetryResult;
      } else {
        // User provided error callback.
        if (onError) {
          onError(error, variables, context);
        }
        throw error;
      }
    }
  };

  return {
    mutate: async (variables: TVariables) => {
      let context: TContext | undefined = undefined;
      if (onMutate) {
        context = await onMutate(variables);
      }

      await mutateTillEnd(0, variables, context);
    },
  };
};

export default useFireAndForgetMutation;
