// OWNER: Kishan Sah
// GitHub: https://github.com/Kishan-shah12
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
