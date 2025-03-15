// src/store/index.js
import {configureStore} from '@reduxjs/toolkit';
import userReducer from './UserSlice';

export const store = configureStore({
  reducer: {
    user: userReducer, // We can add more slices here later if needed
  },
});
