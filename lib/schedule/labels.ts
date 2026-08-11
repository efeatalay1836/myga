// Full literal Tailwind class strings (not composed at runtime) so
// Tailwind's static scanner can see and generate them. Maps to the chart-*
// theme tokens so lesson types stay color-coded with the rest of the app.
// This is styling, not display text, so it lives here rather than in
// lib/i18n/tr.ts - the Turkish labels for these same lesson_type values are
// in t.enums.lessonType.
export const LESSON_TYPE_STYLE: Record<
  string,
  { badgeClassName: string; barColor: string }
> = {
  private: { badgeClassName: "border-chart-3 text-chart-3", barColor: "var(--chart-3)" }, // ocean blue
  group: { badgeClassName: "border-chart-1 text-chart-1", barColor: "var(--chart-1)" }, // turquoise
};

export const DEFAULT_LESSON_TYPE_STYLE = {
  badgeClassName: "border-chart-5 text-chart-5",
  barColor: "var(--chart-5)",
};
