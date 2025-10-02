import {createSlice} from '@reduxjs/toolkit';

export type Modal = {
  text?: string;
  visible: boolean;
};

type ModalPayload = {
  payload: Partial<Modal>;
};

const slice = createSlice({
  name: 'modalFail',
  initialState: {
    text: '',
    visible: false,
  } as Modal,
  reducers: {
    modalConfig: (state, {payload}: ModalPayload) => {
      state.text = payload.text;
      state.visible = true;
    },
    offModal: state => {
      state.text = '';
      state.visible = false;
    },
  },
});

export const {modalConfig, offModal} = slice.actions;

export default slice.reducer;
