import {createSlice} from '@reduxjs/toolkit';

export type Modal = {
  text1?: string;
  text2?: string;
  visible: boolean;
};

type ModalPayload = {
  payload: Partial<Modal>;
};

const slice = createSlice({
  name: 'modal',
  initialState: {
    text1: '',
    text2: '',
    visible: false,
  } as Modal,
  reducers: {
    modalConfig: (state, {payload}: ModalPayload) => {
      state.text1 = payload.text1;
      state.text2 = payload.text2;
      state.visible = true;
    },
    offModal: state => {
      state.text1 = '';
      state.text2 = '';
      state.visible = false;
    },
  },
});

export const {modalConfig, offModal} = slice.actions;

export default slice.reducer;
