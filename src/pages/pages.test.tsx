import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CertificationsPage } from "./CertificationsPage";
import { HomePage } from "./HomePage";

const renderAt = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("landing page", () => {
  it("renders no certification-specific content", () => {
    renderAt(<HomePage />);
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/CCAR-F/);
    expect(text).not.toMatch(/Claude/);
    expect(text).not.toMatch(/Anthropic/);
    expect(text).not.toMatch(/170 questions/);
  });

  it("renders no study-material copy (it is a personal landing, not a sales page)", () => {
    renderAt(<HomePage />);
    const text = (document.body.textContent ?? "").toLowerCase();
    expect(text).not.toMatch(/domain weighting/);
    expect(text).not.toMatch(/practice question/);
    expect(text).not.toMatch(/mock exam/);
  });

  it("routes the reader to the certification index", () => {
    renderAt(<HomePage />);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/certifications");
  });

  it("offers a working focus timer and the build diagram", () => {
    renderAt(<HomePage />);
    expect(screen.getByRole("button", { name: /start focus|resume/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /how a page on this site reaches your browser/i }),
    ).toBeInTheDocument();
  });
});

describe("certifications index", () => {
  it("lists the live certification with its exam shape", () => {
    renderAt(<CertificationsPage />);
    expect(screen.getAllByText("CCAR-F").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Claude Certified Architect/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/720/).length).toBeGreaterThan(0);
  });

  it("links each certification to its own route", () => {
    renderAt(<CertificationsPage />);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/c/ccar-f");
    expect(hrefs).toContain("/c/ccar-f/study");
  });
});
