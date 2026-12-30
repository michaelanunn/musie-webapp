import { pickFocused } from "./feed";

it("plays only the post that is in focus", () => {
  expect(pickFocused([{ id: "a", top: -300, bottom: 200 }, { id: "b", top: 300, bottom: 700 }], 0, 800)).toBe("b");
  expect(pickFocused([{ id: "a", top: 0, bottom: 200 }, { id: "b", top: 300, bottom: 500 }, { id: "c", top: 600, bottom: 800 }], 0, 800)).toBe("b");
});
it("plays nothing while every post is mostly off screen", () => {
  expect(pickFocused([{ id: "a", top: -400, bottom: 100 }, { id: "b", top: 700, bottom: 1200 }], 0, 800)).toBeNull();
});
it("plays a video taller than the screen once it fills most of it", () => {
  expect(pickFocused([{ id: "tall", top: -200, bottom: 1400 }], 0, 800)).toBe("tall");
});
