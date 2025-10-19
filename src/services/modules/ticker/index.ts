// Need to use the React-specific entry point to import createApi
import {QueryReturnValue} from '@reduxjs/toolkit/dist/query/baseQueryTypes';
import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';

export const tickerApi = createApi({
  reducerPath: 'tickerApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://open-api.bingx.com/openApi/swap/v2/quote/ticker',
  }),
  endpoints: builder => ({
    getTicker: builder.query<QueryReturnValue, any>({
      query: () => `/openApi/swap/v2/quote/ticker`,
    }),
  }),
});

export const {useGetTickerQuery} = tickerApi;
