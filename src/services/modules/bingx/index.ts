import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {RootState} from '../../../store';
import CryptoJS from 'crypto-js';
import {QueryReturnValue} from '@reduxjs/toolkit/dist/query/baseQueryTypes';

const bingxBaseQuery = fetchBaseQuery({
  baseUrl: 'https://open-api.bingx.com/',
  prepareHeaders: (headers, {getState}) => {
    const apiKey = (getState() as RootState).bingx.apiKey;

    if (apiKey) {
      const hmac = CryptoJS.HmacSHA256('test', (apiKey as any).apiSecretKey);
      const hmacHex = hmac.toString(CryptoJS.enc.Hex);
      const timestamp = Date.now();
      headers.set('X-BX-APIKEY', (apiKey as any).apiKey);
      headers.set('X-BX-TIMESTAMP', timestamp.toString());
      headers.set('X-BX-SIGNATURE', hmacHex);
    }
    return headers;
  },
});

export const bingxApi = createApi({
  reducerPath: 'bingxApi',
  baseQuery: bingxBaseQuery,
  endpoints: builder => ({
    getAccount: builder.query({
      query: () => 'openApi/swap/v2/user/balance',
    }),
    getCoinRSI: builder.query<
      QueryReturnValue,
      {symbol: string; interval: string; limit: string}
    >({
      query: ({symbol, interval, limit}) =>
        `openApi/swap/v3/quote/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`,
    }),
  }),
});

export const {useGetAccountQuery, useGetCoinRSIQuery, useLazyGetCoinRSIQuery} =
  bingxApi;
