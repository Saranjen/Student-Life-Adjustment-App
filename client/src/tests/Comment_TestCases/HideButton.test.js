import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CommentSidebar from '../../components/CommentSidebar/CommentSidebar';

describe('CommentSidebar Component', () => {
  test('should hide the sidebar when isHidden is true', () => {
    render(<CommentSidebar isHidden={true} onToggle={() => {}} />);

    // Check that the sidebar is not in the document when isHidden is true
    const sidebar = screen.queryByText('Comments');
    expect(sidebar).toBeNull();
  });

  test('should show the sidebar when isHidden is false', () => {
    render(<CommentSidebar isHidden={false} onToggle={() => {}} />);

    // Check that the sidebar is visible when isHidden is false
    const sidebar = screen.getByText('Comments');
    expect(sidebar).toBeInTheDocument();
  });

  test('should toggle the sidebar visibility', () => {
    const { rerender } = render(<CommentSidebar isHidden={true} onToggle={() => {}} />);

    // Sidebar should be hidden initially
    let sidebar = screen.queryByText('Comments');
    expect(sidebar).toBeNull();

    // Now change the isHidden prop to false
    rerender(<CommentSidebar isHidden={false} onToggle={() => {}} />);

    // Sidebar should be visible now
    sidebar = screen.getByText('Comments');
    expect(sidebar).toBeInTheDocument();
  });
});
