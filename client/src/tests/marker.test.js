test("renders all markers with popups", () => {
    render(
      <BrowserRouter>
        <Map />
      </BrowserRouter>
    );
  
    // Ensure markers' popup texts exist in the document
    expect(screen.getByText("PAC")).toBeInTheDocument();
    expect(screen.getByText("MC")).toBeInTheDocument();
    expect(screen.getByText("SCH")).toBeInTheDocument();
    expect(screen.getByText("HH")).toBeInTheDocument();
  });