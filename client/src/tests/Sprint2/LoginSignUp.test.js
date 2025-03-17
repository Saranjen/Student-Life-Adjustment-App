import '@testing-library/jest-dom';
import { render, fireEvent, screen } from'@testing-library/react';
import Navbar from  '../../components/Navigation/Navbar';
import { BrowserRouter as Router } from 'react-router-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';

jest.mock('firebase/auth', () => ({
    getAuth: jest.fn(),
    onAuthStateChanged: jest.fn(),
    createUserWithEmailAnDdPassword: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
    signOut: jest.fn(),
    updateProfile: jest.fn(),
    auth: {},
    db: {},
}));

const mockStore = configureStore([]);
const store = mockStore({
    user: { userData: { displayName: 'Test User', email: 'testuser@example.com' } },
});

describe('Navbar', () => {

    beforeEach(() => {
        onAuthStateChanged.mockImplementation((auth, callback) => {
            callback(null);
            return jest.fn();
        });
    });

    test('opens the login modal when clicking on the "Log In" navbar option', () => {
        render(
            <Provider store={store}>
                <Router> 
                    <Navbar />
                </Router>
            </Provider>
        );

        // Click Log In among navbar options
        fireEvent.click(screen.getByRole('button', { name:/log in/i}));

        // Make sure the right tab is open
        expect(screen.getByText(/log in to navigateuw/i)).toBeInTheDocument();
    });

    test('opens the sign up modal when clicking on the "Sign Up" navbar option', () => {
        render(
            <Provider store={store}>
                <Router> 
                    <Navbar />
                </Router>
            </Provider>
        );

        fireEvent.click(screen.getByRole('button', { name:/sign up/i}));

        expect(screen.getByText(/sign up for navigateuw/i)).toBeInTheDocument();
    });

    test('displays correct information when switching between log in and sign up tabs', () => {
        render(
            <Provider store={store}>
                <Router> 
                    <Navbar />
                </Router>
            </Provider>
        );

        // First click to log in window
        fireEvent.click(screen.getByRole('button', { name:/log in/i}));
        // Check if log in tab is available
        expect(screen.getByRole('tab', {name: /log in/i})).toBeInTheDocument();

        // Then switch to sign up tab
        fireEvent.click(screen.getByRole('tab', {name:/sign up/i}));
        // Check if sign up tab is available
        expect(screen.getByRole('tab', {name: /sign up/i})).toBeInTheDocument();
    });
});