import React from 'react';
import {render, screen, fireEvent} from '@testing-library/react';
import {Provider} from 'react-redux';
import configureStore from 'redux-mock-store';
import '@testing-library/jest-dom';
import ContactUs from '../../../components/ContactUs';

// Mock Redux store
const mockStore = configureStore([]);
const store = mockStore({
  user: {userData: {username: 'testuser', email: 'test@example.com'}},
});

describe('ContactUs Component - Input Field Tests', () => {
  it('updates the inquiry type when user selects an option', async () => {
    render(
      <Provider store={store}>
        <ContactUs />
      </Provider>,
    );

    // Open the dropdown
    fireEvent.mouseDown(screen.getByLabelText(/inquiry type/i));

    // Select "Bug Report"
    fireEvent.click(screen.getByText(/Bug Report/i));

    // Ensure the dropdown is updated to show "Bug Report"
    expect(screen.getByRole('combobox')).toHaveTextContent('Bug Report');
  });

  it('updates the message field when user types', () => {
    render(
      <Provider store={store}>
        <ContactUs />
      </Provider>,
    );

    const messageInput = screen.getByLabelText(/your message/i);

    // Type into the message input
    fireEvent.change(messageInput, {
      target: {value: 'This is a test message.'},
    });

    // Expect the input value to have updated
    expect(messageInput).toHaveValue('This is a test message.');
  });
});
