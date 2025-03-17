import React from 'react';
import {render, screen} from '@testing-library/react';
import {Provider} from 'react-redux';
import configureStore from 'redux-mock-store';
import '@testing-library/jest-dom';
import ContactUs from '../../../components/ContactUs';

// Mock Redux store
const mockStore = configureStore([]);
const store = mockStore({
  user: {userData: {username: 'testuser', email: 'test@example.com'}},
});

describe('ContactUs Component - Render Tests', () => {
  it('renders the Contact Us form correctly', () => {
    render(
      <Provider store={store}>
        <ContactUs />
      </Provider>,
    );

    expect(screen.getByText(/contact us/i)).toBeInTheDocument();
    expect(screen.getByText(/we'd love to hear from you/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/inquiry type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/your message/i)).toBeInTheDocument();
    expect(screen.getByRole('button', {name: /submit/i})).toBeInTheDocument();
  });
});
