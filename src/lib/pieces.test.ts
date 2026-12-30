import { pieceKey } from "./pieces";
it("finds pieces without accents, apostrophes or punctuation", () => {
  expect(pieceKey("Für Elise")).toBe("fur elise");
  expect(pieceKey("Nocturne Op. 9 No. 2")).toBe("nocturne op 9 no 2");
  expect(pieceKey("Isn't She Lovely")).toBe("isnt she lovely");
});
