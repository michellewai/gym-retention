import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App";

test("shows the heading", () => {
  render(<App />);

  const heading = screen.getByRole("heading", {
    name: "Climbing Gym Retention",
  });
  expect(heading).toBeInTheDocument();
});
