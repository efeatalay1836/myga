export const LESSON_TYPE_LABEL: Record<string, string> = {
  private: "Private",
  group: "Group",
  kids: "Kids",
  clinic: "Clinic",
};

// Full literal Tailwind class strings (not composed at runtime) so
// Tailwind's static scanner can see and generate them. Maps to the chart-*
// theme tokens so lesson types stay color-coded with the rest of the app.
export const LESSON_TYPE_STYLE: Record<
  string,
  { badgeClassName: string; barColor: string }
> = {
  private: { badgeClassName: "border-chart-3 text-chart-3", barColor: "var(--chart-3)" }, // ocean blue
  group: { badgeClassName: "border-chart-1 text-chart-1", barColor: "var(--chart-1)" }, // turquoise
  kids: { badgeClassName: "border-chart-2 text-chart-2", barColor: "var(--chart-2)" }, // coral
  clinic: { badgeClassName: "border-chart-4 text-chart-4", barColor: "var(--chart-4)" }, // sand
};

export const DEFAULT_LESSON_TYPE_STYLE = {
  badgeClassName: "border-chart-5 text-chart-5",
  barColor: "var(--chart-5)",
};

export const SKILL_LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};
