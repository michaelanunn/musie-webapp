import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, it, expect } from "vitest";
import { AuthorAvatar } from "./AuthorAvatar";

afterEach(cleanup);
it("shows the author's photo, with their emoji as a failed-image fallback", () => {
  render(<AuthorAvatar author={{ id: "author", username: "musician", emoji: "🎸", followed: false, avatar_url: "/photo.jpg" }} />);
  const image = screen.getByRole("img", { name: "@musician's profile picture" });
  expect(image).toHaveAttribute("src", "/photo.jpg");
  fireEvent.error(image);
  expect(screen.getByRole("img", { name: "@musician's profile picture" })).toHaveTextContent("🎸");
});