# Visual Baseline Test Plan

## Application Overview

Platform-stable visual regression checks using Playwright `toHaveScreenshot` baselines. The fixtures render text-free solid-colour geometry through `page.setContent`, avoiding font and anti-aliasing drift between operating systems, so a single baseline per project can be shared by macOS and Linux CI. Feature-specific CSS/DOM assertions for the live `/visual_diff` page remain covered in `e2e/visual-diff/visual-diff.spec.ts`.

## Test Scenarios

### 1. Visual baselines

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Solid tile grid matches the committed screenshot baseline

**File:** `e2e/visual-baselines/visual-baselines.spec.ts`

**Steps:**
  1. Set the viewport to a fixed 320x200 size and render a 4x2 grid of solid-colour tiles with `page.setContent`.
  2. Assert the viewport screenshot matches `tile-grid.png` with zero pixel difference tolerance.

#### 1.2. Wrapped flex tile layout matches the committed screenshot baseline

**File:** `e2e/visual-baselines/visual-baselines.spec.ts`

**Steps:**
  1. Set the viewport to 240x160 and render a 3x2 flex-wrapped panel of solid-colour tiles.
  2. Assert the screenshot matches `flex-tiles.png` with zero pixel difference tolerance.
