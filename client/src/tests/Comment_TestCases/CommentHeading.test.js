import React from 'react';
import '@testing-library/jest-dom';
import {render, screen} from '@testing-library/react';
import CommentSidebar from '../../components/CommentSidebar/CommentSidebar';

describe('CommentSidebar', () => {
  it('renders the Comments heading', () => {
    render(<CommentSidebar />);
    expect(screen.getByText('Comments')).toBeInTheDocument();
  });
});
