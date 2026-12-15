export function colWidth(key: string): number {
  if (key === "full_name" || key === "branch_name") return 35;
  if (key === "inss_number") return 18;
  return 14;
}
