import React from "react";
import "@testing-library/jest-dom";
import { render, fireEvent, screen } from "@testing-library/react";
import CommentSidebar from "../components/CommentSidebar/CommentSidebar";

describe("CommentSidebar - Adding Comments", () => {
  test("adds a new comment when the user enters text and clicks submit", () => {
    render(<CommentSidebar />);

    const headingInput = screen.getByPlaceholderText("Enter title...");
    const commentInput = screen.getByPlaceholderText("Enter comment...");
    const submitButton = screen.getByText("Submit");

    fireEvent.change(headingInput, { target: { value: "Test Title" } });
    fireEvent.change(commentInput, { target: { value: "Test Comment" } });

    fireEvent.click(submitButton);

    expect(screen.getByText("Test Title")).toBeInTheDocument();
    expect(screen.getByText("Test Comment")).toBeInTheDocument();
  });
});
