import {createSlice} from '@reduxjs/toolkit';

export type User = {
  avatar: string;
  name: string;
  email: string;
};

export type AccountState = {
  loggedIn: boolean;
  token?: string;
  account?: User;
  email: any[];
};

type AccountPayload = {
  payload: Partial<AccountState>;
};

const slice = createSlice({
  name: 'auth',
  initialState: {
    token: undefined,
    loggedIn: false,
    account: undefined,
    email: [],
  } as AccountState,
  reducers: {
    storeDataAuth: (state, action) => {
      state.loggedIn = true;
      state.token = action.payload.token;
      state.account = action.payload.account;
      if (!state.email.includes(action.payload.email)) {
        state.email = [...state.email, action.payload.email];
      }
    },
    storeDataAccount: (state, action) => {},
    logout: state => {
      state.loggedIn = false;
      state.token = undefined;
      state.account = undefined;
    },
  },
});

export const {storeDataAuth, logout, storeDataAccount} = slice.actions;

export default slice.reducer;
