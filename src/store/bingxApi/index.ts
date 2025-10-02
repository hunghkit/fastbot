import {createSlice} from '@reduxjs/toolkit';

export type ApiKey = {
  apiKey?: string;
  apiSecretKey?: string;
};

type Payload = {
  payload: Partial<ApiKey>;
};

const slice = createSlice({
  name: 'bingx',
  initialState: {
    apiKey: '',
    apiSecretKey: '',
  } as ApiKey,
  reducers: {
    storeDataAuth: (state, {payload}:Payload) => {
      state.apiKey = payload.apiKey;
      state.apiSecretKey = payload.apiSecretKey;
    },
  },
});

export const {storeDataAuth} = slice.actions;

export default slice.reducer;
