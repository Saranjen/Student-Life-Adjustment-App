import React from "react";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import CommentSidebar from "../components/CommentSidebar/CommentSidebar";

describe("CommentSidebar", () => {
  test('displays "No comments yet." when no comments exist', () => {
    render(<CommentSidebar />);
    
    expect(screen.getByText("No comments yet.")).toBeInTheDocument();
  });
});
