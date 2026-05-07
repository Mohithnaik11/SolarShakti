import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Utility to generate random numbers in range
export function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Calculates estimated generation based on weather
export function simulateGeneration(weather: 'sunny' | 'cloudy' | 'partly_cloudy'): number {
  switch (weather) {
    case 'sunny': return randomInRange(12, 18);
    case 'partly_cloudy': return randomInRange(8, 12);
    case 'cloudy': return randomInRange(3, 7);
    default: return 0;
  }
}

// Fixed unit rate for MVP
export const UNIT_RATE_INR = 8;
export const EXPORT_RATE_INR = 3; // Example feed-in tariff
