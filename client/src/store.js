// src/store.js
import {createStore} from 'redux';

const initialState = {
  userData: null,
};

function rootReducer(state = initialState, action) {
  switch (action.type) {
    case 'SET_USER':
      return {...state, userData: action.payload};
    case 'CLEAR_USER':
      return {...state, userData: null};
    default:
      return state;
  }
}

export const store = createStore(
  rootReducer,
  // Enable Redux DevTools Extension if available
  window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__(),
);
