import { expect, it } from "vitest";
import { resultHeading } from "./resultHeadings";

it("uses the Notion heading for the pipe carrier (01.12)", () => {
  expect(resultHeading("lastmile", "pipe-carrier", "camera")).toMatch(/^Не всё пошло по плану$/);
});
