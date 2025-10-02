import {
  BaseQueryFn,
  FetchArgs,
  createApi,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/dist/query/react';
import {API_URL} from './config';
import {RootState} from '../store';
import Toast from 'react-native-toast-message';
import i18n from '../i18n';

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers, {getState, endpoint}) => {
    const token = (getState() as RootState).auth.token;
    if (token && endpoint !== 'refresh') {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithInterceptor: BaseQueryFn<
  string | FetchArgs | any,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error) {
    let message: string = (result.error.data as any).message;
    if (
      typeof result.error?.status === 'number' &&
      message !== '1106' &&
      message !==
        'otp must be a number conforming to the specified constraints,otp should not be empty'
    ) {
      Toast.show({
        type: 'error',
        text1: `${i18n.t('error:data-error')}`,
        text2:
          message == 'password is not strong enough'
            ? `${i18n.t('error:password-not-strong')}`
            : message == '1105'
            ? `${i18n.t('error:1105')}`
            : message == '1101'
            ? `${i18n.t('error:1101')}`
            : message == '1102'
            ? `${i18n.t('error:1102')}`
            : message == '8100'
            ? `${i18n.t('error:8100')}`
            : `${i18n.t('error:data-error-2')}`,
      });
    } else {
    }
  }
  return result;
};

export type BaseResponse<T = any> = {
  data: T;
};

export const api = createApi({
  baseQuery: baseQueryWithInterceptor,
  endpoints: () => ({}),
});
