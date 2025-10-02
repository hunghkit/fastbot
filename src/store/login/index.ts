import {createSlice} from '@reduxjs/toolkit';

export type Account = {
  logged: number;
};

const slice = createSlice({
  name: 'logged',
  initialState: {
    logged: 0,
  } as Account,
  reducers: {
    loggedHandle: (state, action) => {
      state.logged = action.payload.logged;
    },
  },
});

export const {loggedHandle} = slice.actions;

export default slice.reducer;
