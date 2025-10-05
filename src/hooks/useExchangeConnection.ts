import {useCallback} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../store/index';
import {
  validateExchangeCredentials,
  storeDataAuth,
  disconnectExchange,
  clearValidationError,
} from '../store/exchange';

export const useExchangeConnection = () => {
  const dispatch = useDispatch();
  const exchangeData = useSelector((state: RootState) => state.exchange);

  const connectExchange = useCallback(
    async ({
      exchangeKey,
      apiKey,
      apiSecretKey,
      password,
    }: {
      exchangeKey: string;
      apiKey: string;
      apiSecretKey: string;
      password: string;
    }) => {
      try {
        const validationResult = await (dispatch as any)(
          validateExchangeCredentials({
            exchangeKey,
            apiKey,
            apiSecretKey,
            password,
          }),
        ).unwrap();

        console.log({
          validationResult,
        });

        // Store connection data
        dispatch(
          storeDataAuth({
            exchangeKey: exchangeKey.toLowerCase(),
            password,
            apiKey,
            apiSecretKey,
            exchangeName: exchangeKey,
            isActive: true,
            connectedAt: new Date().toISOString(),
          }),
        );

        return {
          success: true,
          data: validationResult,
        };
      } catch (error: any) {
        return {
          success: false,
          error: error.message,
        };
      }
    },
    [dispatch],
  );

  const disconnectExchangeConnection = useCallback(() => {
    dispatch(disconnectExchange());
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearValidationError());
  }, [dispatch]);

  return {
    // Data
    exchangeData,
    isConnected: exchangeData.isActive,
    isValidating: exchangeData.isValidating,
    validationError: exchangeData.validationError,
    lastValidation: exchangeData.lastValidation,

    // Actions
    connectExchange,
    disconnectExchange: disconnectExchangeConnection,
    clearError,
  };
};
