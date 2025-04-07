import React from 'react';
import {render, screen, fireEvent, waitFor} from '@testing-library/react';
import '@testing-library/jest-dom';
import {Provider} from 'react-redux';
import configureStore from 'redux-mock-store';
import CreateStudyGroupForm from '../../components/GroupStudy/CreateStudyGroupForm';

const mockStore = configureStore([]);
const store = mockStore({
  user: {
    userData: {
      username: 'testuser',
    },
  },
});

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({groupId: 123}),
  }),
);
global.alert = jest.fn();

const renderWithProvider = (ui, {store}) =>
  render(<Provider store={store}>{ui}</Provider>);

const mockHandleClose = jest.fn();
const mockFetchGroups = jest.fn();

describe('CreateStudyGroupForm', () => {
  beforeEach(() => {
    fetch.mockClear();
    alert.mockClear();
  });

  it('renders the modal form when open is true', () => {
    renderWithProvider(
      <CreateStudyGroupForm
        open={true}
        handleClose={mockHandleClose}
        fetchGroups={mockFetchGroups}
      />,
      {store},
    );

    expect(screen.getByText('Create New Study Group')).toBeInTheDocument();
    expect(screen.getByLabelText(/Group Title/i)).toBeInTheDocument();
  });

  it('submits form with required fields', async () => {
    renderWithProvider(
      <CreateStudyGroupForm
        open={true}
        handleClose={mockHandleClose}
        fetchGroups={mockFetchGroups}
      />,
      {store},
    );

    fireEvent.change(screen.getByLabelText(/Group Title/i), {
      target: {value: 'Math Study'},
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: {value: 'Math'},
    });
    fireEvent.change(screen.getByLabelText(/Building Code/i), {
      target: {value: 'ENG'},
    });
    fireEvent.change(screen.getByLabelText(/Room Number/i), {
      target: {value: '101'},
    });
    fireEvent.change(screen.getByLabelText(/Date/i), {
      target: {value: '2025-04-10'},
    });
    fireEvent.change(screen.getByLabelText(/Start Time/i), {
      target: {value: '10:00'},
    });
    fireEvent.change(screen.getByLabelText(/End Time/i), {
      target: {value: '11:00'},
    });

    fireEvent.click(screen.getByText(/Add Group/i));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2); // create group + add creator
      expect(mockFetchGroups).toHaveBeenCalled();
      expect(mockHandleClose).toHaveBeenCalled();
    });
  });

  it('shows alert if required fields are missing', () => {
    renderWithProvider(
      <CreateStudyGroupForm
        open={true}
        handleClose={mockHandleClose}
        fetchGroups={mockFetchGroups}
      />,
      {store},
    );

    fireEvent.click(screen.getByText(/Add Group/i));

    // No API call should be made if form is incomplete
    expect(fetch).not.toHaveBeenCalled();
  });

  it('creates 4 sessions when recurring is checked', async () => {
    renderWithProvider(
      <CreateStudyGroupForm
        open={true}
        handleClose={mockHandleClose}
        fetchGroups={mockFetchGroups}
      />,
      {store},
    );

    fireEvent.change(screen.getByLabelText(/Group Title/i), {
      target: {value: 'Weekly Study'},
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: {value: 'Biology'},
    });
    fireEvent.change(screen.getByLabelText(/Building Code/i), {
      target: {value: 'BIO'},
    });
    fireEvent.change(screen.getByLabelText(/Room Number/i), {
      target: {value: 'B101'},
    });
    fireEvent.change(screen.getByLabelText(/Date/i), {
      target: {value: '2025-04-01'},
    });
    fireEvent.change(screen.getByLabelText(/Start Time/i), {
      target: {value: '09:00'},
    });
    fireEvent.change(screen.getByLabelText(/End Time/i), {
      target: {value: '10:00'},
    });

    fireEvent.click(screen.getByLabelText(/Recurring Session/i)); // Check recurring

    fireEvent.click(screen.getByText(/Add Group/i));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(8); // 4 sessions * 2 fetches (create + add user)
      expect(mockFetchGroups).toHaveBeenCalled();
      expect(mockHandleClose).toHaveBeenCalled();
    });
  });

  it('shows alert when fetch fails during group creation', async () => {
    fetch.mockImplementationOnce(() =>
      Promise.resolve({ok: false, json: () => Promise.resolve()}),
    );

    renderWithProvider(
      <CreateStudyGroupForm
        open={true}
        handleClose={mockHandleClose}
        fetchGroups={mockFetchGroups}
      />,
      {store},
    );

    fireEvent.change(screen.getByLabelText(/Group Title/i), {
      target: {value: 'Fail Group'},
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: {value: 'FailSub'},
    });
    fireEvent.change(screen.getByLabelText(/Building Code/i), {
      target: {value: 'FL'},
    });
    fireEvent.change(screen.getByLabelText(/Room Number/i), {
      target: {value: '001'},
    });
    fireEvent.change(screen.getByLabelText(/Date/i), {
      target: {value: '2025-05-01'},
    });
    fireEvent.change(screen.getByLabelText(/Start Time/i), {
      target: {value: '08:00'},
    });
    fireEvent.change(screen.getByLabelText(/End Time/i), {
      target: {value: '09:00'},
    });

    fireEvent.click(screen.getByText(/Add Group/i));

    await waitFor(() => {
      expect(alert).toHaveBeenCalledWith('Failed to create study group');
    });
  });

  it('shows alert if adding creator to group fails', async () => {
    // First call (create) succeeds, second call (add user) fails
    fetch
      .mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({groupId: 123}),
        }),
      )
      .mockImplementationOnce(() => Promise.reject('add failed'));

    renderWithProvider(
      <CreateStudyGroupForm
        open={true}
        handleClose={mockHandleClose}
        fetchGroups={mockFetchGroups}
      />,
      {store},
    );

    fireEvent.change(screen.getByLabelText(/Group Title/i), {
      target: {value: 'Edge Case'},
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: {value: 'Chem'},
    });
    fireEvent.change(screen.getByLabelText(/Building Code/i), {
      target: {value: 'CHM'},
    });
    fireEvent.change(screen.getByLabelText(/Room Number/i), {
      target: {value: '301'},
    });
    fireEvent.change(screen.getByLabelText(/Date/i), {
      target: {value: '2025-06-10'},
    });
    fireEvent.change(screen.getByLabelText(/Start Time/i), {
      target: {value: '15:00'},
    });
    fireEvent.change(screen.getByLabelText(/End Time/i), {
      target: {value: '16:00'},
    });

    fireEvent.click(screen.getByText(/Add Group/i));

    await waitFor(() => {
      expect(alert).toHaveBeenCalledWith('Failed to create study group');
    });
  });
});
