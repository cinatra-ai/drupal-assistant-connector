// The small boxes of the page are not cards: they keep their 14px corner and do
// not read the card radius of the theme. The page is a server component that
// this suite does not render, so the test reads the opening tag of each box.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SOURCE = readFileSync(join(process.cwd(), "src", "settings-page.tsx"), "utf8");

/** The opening tags that carry `data-corner="box"`, each with the text after it. */
const BOXES = Array.from(SOURCE.matchAll(/<[a-zA-Z]+\s[^<>]*data-corner="box"[^<>]*>/g), (match) => ({
  tag: match[0],
  after: SOURCE.slice(match.index + match[0].length).trimStart(),
}));

const classesOf = (tag: string) => (/className="([^"]*)"/.exec(tag)?.[1] ?? "").split(/\s+/);

describe("the corner of the small boxes", () => {
  it.each([
    ["the box that says that no site is configured", (box: (typeof BOXES)[number]) => box.after.startsWith("No Drupal instances configured.")],
    ["the row of a site", (box: (typeof BOXES)[number]) => box.tag.includes("key={s.id}")],
  ])("%s carries its own corner", (_name, isBox) => {
    const boxes = BOXES.filter(isBox);
    expect(boxes).toHaveLength(1);
    expect(classesOf(boxes[0].tag)).toContain("rounded-xl");
    expect(classesOf(boxes[0].tag)).not.toContain("rounded-card");
  });
});
