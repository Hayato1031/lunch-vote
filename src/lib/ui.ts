// CSS linear-gradient strings to use directly in style prop
export const LINEAR_GRADIENTS: string[] = [
  "linear-gradient(90deg, #6366f1, #06b6d4)",
  "linear-gradient(90deg, #d946ef, #f43f5e)",
  "linear-gradient(90deg, #10b981, #84cc16)",
  "linear-gradient(90deg, #f59e0b, #f97316)",
  "linear-gradient(90deg, #0ea5e9, #2563eb)",
  "linear-gradient(90deg, #8b5cf6, #7c3aed)",
  "linear-gradient(90deg, #ec4899, #f43f5e)",
];

export function gradientCssForIndex(index: number): string {
  return LINEAR_GRADIENTS[index % LINEAR_GRADIENTS.length];
}
