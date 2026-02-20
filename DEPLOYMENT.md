# Deployment Guide for PowPlan

## Version Control (GitHub) - Recommended Soon

### Why set up GitHub now?
- ✅ Backup your code
- ✅ Track changes as you develop
- ✅ Easy to roll back if something breaks
- ✅ Collaborate with others later

### Quick Setup:

```bash
# Initialize git repo
git init

# Add all files
git add .

# First commit
git commit -m "Initial PowPlan setup"

# Create repo on GitHub, then:
git remote add origin https://github.com/yourusername/powplan.git
git branch -M main
git push -u origin main
```

**Important**: Make sure `.env` is in `.gitignore` (it already is) - never commit your Supabase keys!

## Deployment Options

### For Mobile Apps (Primary):

**Expo Application Services (EAS)**
- Build iOS/Android apps
- Submit to App Store / Play Store
- Over-the-air updates
- Free tier available

**Setup later when ready:**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios
eas build --platform android
```

### For Web Version (Optional):

If you want to deploy a web version later:
- **Expo Web**: Built-in, just run `npx expo export:web`
- **Vercel**: Can host Expo web builds
- **Netlify**: Alternative option

But since PowPlan is mobile-first, web deployment isn't a priority.

## Current Priority

1. ✅ Get app running locally (`npm start`)
2. ✅ Test core features
3. ⏳ Set up GitHub (good practice)
4. ⏳ Deploy to app stores (when ready)

## Recommendation

**Set up GitHub now** - it's quick and protects your work.  
**Skip Vercel** - not needed for mobile apps. Use EAS when you're ready to deploy.
