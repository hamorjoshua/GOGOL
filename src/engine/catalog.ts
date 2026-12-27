import type { Level } from './game.ts'
export const goals = [28, 34, 37] as const
export const allSeeds = Array.from({ length: 112 }, (_, i) => i + 1)
const expertSeeds = [
  1, 2, 3, 4, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 23, 24, 25, 27, 28, 29, 30, 31, 32, 33,
  36, 37, 39, 40, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 57, 59, 62, 63, 64, 65,
  66, 68, 69, 71, 73, 74, 75, 77, 78, 79, 81, 82, 83, 85, 86, 87, 88, 89, 92, 94, 95, 97, 98, 99,
  100, 101, 102, 103, 105, 106, 107, 109, 110, 111,
]
export const eligible = (level: Level) => (level === 2 ? expertSeeds : allSeeds)
