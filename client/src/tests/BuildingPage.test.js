import '@testing-library/jest-dom';
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BuildingPage from "../components/app/BuildingPage"
import buildingData from "../components/app/BuildingData"

test.each(Object.entries(buildingData))(
  "renders correct name and acronym for each building",
  (slug, { name, acronym }) => {
    render(
      <MemoryRouter initialEntries={[`/${slug}`]}>
        <Routes>
          <Route path="/:buildingSlug" element={<BuildingPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(`${name} - ${acronym}`)).toBeInTheDocument();
  }
);
