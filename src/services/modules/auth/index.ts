import {QueryReturnValue} from '@reduxjs/toolkit/dist/query/baseQueryTypes';
import {api} from '../../api';
import {ApiRoutes} from '../../config';

export const authApi = api.injectEndpoints({
  endpoints: build => ({
    login: build.mutation<QueryReturnValue, {email: string; password: string}>({
      queryFn: async ({email, password}) => {
        console.log('email', email);
        console.log('password', password);
        // Mock data response
        const mockResponse = {
          data: {
            user: {
              id: '123',
              email: email,
              name: 'Mock User',
            },
            token: 'mockToken123',
          },
          error: null,
        };
        return Promise.resolve({data: mockResponse});
      },
    }),
    register: build.mutation<
      QueryReturnValue,
      {name: string; email: string; password: string; confirmPw: string}
    >({
      query: ({name, email, password, confirmPw}) => ({
        body: {
          name: name,
          email: email,
          password: password,
          confirmPw: confirmPw,
        },
        method: 'POST',
        url: ApiRoutes.REGISTER_ACCOUNT,
      }),
    }),
    forgotPassword: build.mutation<QueryReturnValue, {email: string}>({
      query: ({email}) => ({
        body: {
          email: email,
        },
        method: 'POST',
        url: ApiRoutes.FORGOT_PASSWORD,
      }),
    }),
    verifyOTP: build.mutation<QueryReturnValue, {email: string; otp: number}>({
      query: ({email, otp}) => ({
        body: {
          email: email,
          otp: otp,
        },
        method: 'POST',
        url: ApiRoutes.OTP_VERIFY,
      }),
    }),
    resetPassword: build.mutation<
      QueryReturnValue,
      {email: string; otp: number; newPassword: string; confirmPw: string}
    >({
      query: ({email, otp, newPassword, confirmPw}) => ({
        body: {
          email: email,
          otp: otp,
          newPassword: newPassword,
          confirmPw: confirmPw,
        },
        method: 'POST',
        url: ApiRoutes.OTP_VERIFY,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useRegisterMutation,
  useVerifyOTPMutation,
  useLoginMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
