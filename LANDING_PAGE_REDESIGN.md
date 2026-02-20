# Landing Page Redesign

## What Changed

### 1. New Landing Page (`app/index.tsx`) ✅

**Design:**
- Minimalistic white background with subtle borders
- Scrollable continuous homepage
- Problem/solution focused messaging
- Feature highlights with icons

**Content:**
- Hero section: "PowPlan - Coordinate your ski & snowboard trips"
- Problem statement: Explains the chaos of group ski trips
- Solution: How PowPlan solves it
- Features list:
  - 📍 See where everyone is on the mountain
  - 💬 No more messaging and waiting for replies
  - 🎯 Plan meetups on the mountain
  - 🗺️ Plot off-piste routes and remember where they are
  - 🍺 Plan your Apres with the group
  - ⏰ Send out reminders

**Actions:**
- If not signed in: "Sign In" button
- If signed in: "Create Trip" and "Join Trip" buttons

### 2. Updated Navigation Flow ✅

**Before:**
- App started → Login → Tabs (Map/Trip/Meetups)
- Tabs always visible

**After:**
- App starts → Landing page (home)
- If not signed in → Sign in option
- If signed in → Create/Join Trip buttons
- Tabs only appear when user is in an active trip

### 3. Routing Updates ✅

- `app/index.tsx` - New landing page (always accessible)
- `app/(auth)/login.tsx` - Redirects to `/` after sign in
- `app/trip/create.tsx` - Sets current trip and redirects to tabs
- `app/trip/join.tsx` - Sets current trip and redirects to tabs
- `app/(tabs)/` - Only accessible when `currentTrip` exists

### 4. Theme Integration ✅

- Updated tabs layout to use theme colors
- All components use theme constants
- Consistent minimalistic white design

## User Flow

### New User:
1. Opens app → Sees landing page
2. Scrolls through features
3. Clicks "Sign In"
4. Signs in → Returns to landing page
5. Clicks "Create Trip" or "Join Trip"
6. Enters trip details → Redirected to tabs (Map/Trip/Meetups)

### Returning User (No Active Trip):
1. Opens app → Sees landing page
2. Clicks "Create Trip" or "Join Trip"
3. Enters trip details → Redirected to tabs

### User with Active Trip:
1. Opens app → Automatically redirected to tabs
2. Can navigate between Map/Trip/Meetups

## Design Principles Applied

✅ **Minimalistic** - Clean white background, subtle borders
✅ **Problem-focused** - Explains the pain point first
✅ **Solution-oriented** - Shows how PowPlan solves it
✅ **Feature-rich** - Lists all capabilities clearly
✅ **Action-oriented** - Clear CTAs (Sign In, Create Trip, Join Trip)
✅ **Context-aware** - Tabs only appear when needed

## Files Changed

- ✅ `app/index.tsx` - Complete redesign
- ✅ `app/_layout.tsx` - Added index route
- ✅ `app/(auth)/login.tsx` - Redirects to `/` instead of tabs
- ✅ `app/trip/create.tsx` - Sets current trip before redirect
- ✅ `app/trip/join.tsx` - Sets current trip before redirect
- ✅ `app/(tabs)/_layout.tsx` - Updated to use theme

## Next Steps

The landing page is now ready! Users will:
1. Understand what PowPlan does
2. See all the features
3. Know how to get started
4. Only see tabs when they're in a trip

The app now follows a logical flow: Home → Sign In → Create/Join Trip → Trip Experience (Tabs)
