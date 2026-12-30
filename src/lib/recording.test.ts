import { canStopRecording, mustStopRecording, uploadProblem, uploadType } from "./recording";
it("keeps recording until at least 5 seconds", () => { expect(canStopRecording(4_999)).toBe(false); expect(canStopRecording(5_000)).toBe(true); });
it("ends a recording at 30 seconds", () => { expect(mustStopRecording(29_999)).toBe(false); expect(mustStopRecording(30_000)).toBe(true); });
it("accepts MP4 and MP3 files of 5 to 30 seconds", () => {
  expect(uploadProblem({ name: "me.mp4", type: "video/mp4", size: 900 }, 12_000)).toBeNull();
  expect(uploadProblem({ name: "me.MP3", type: "", size: 900 }, 30_040)).toBeNull();
  expect(uploadType({ name: "me.mp3", type: "audio/mp3" })).toBe("audio/mpeg");
  expect(uploadProblem({ name: "me.wav", type: "audio/wav", size: 900 })).toMatch(/MP4 video or an MP3/);
  expect(uploadProblem({ name: "me.mp3", type: "audio/mpeg", size: 900 }, 4_000)).toMatch(/5 to 30 seconds/);
  expect(uploadProblem({ name: "me.mp3", type: "audio/mpeg", size: 900 }, 192_000)).toMatch(/3:12/);
});
