# Sign in with Google

The app supports **Sign in with Google** via Supabase Auth. To enable it:

## 1. Get the callback URL from Supabase (you already have this)

In Supabase: **Authentication → Providers → Google**. Copy the **Callback URL (for OAuth)** shown there (e.g. `https://jpiwmptkszxzuymwgxoi.supabase.co/auth/v1/callback`). You’ll add this in Google in the next step.

## 2. Create credentials in Google Cloud Console

The **Client ID** and **Client secret** are created in Google, then pasted into Supabase. Supabase does not generate them.

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. Open **APIs & Services → Credentials**.
4. Click **+ Create Credentials** → **OAuth client ID**.
5. If asked, configure the **OAuth consent screen** (e.g. User type: External, add app name and support email).
6. Back in **Create OAuth client ID**:
   - **Application type**: **Web application**.
   - **Authorized redirect URIs**: click **Add URI** and paste the **callback URL** you copied from Supabase (e.g. `https://YOUR-PROJECT.supabase.co/auth/v1/callback`).
7. Click **Create**. Google will show a dialog with your **Client ID** and **Client secret** — copy both (you can also find them later under Credentials).
8. Paste the **Client ID** into Supabase’s “Client IDs” field and the **Client secret** into “Client Secret (for OAuth)”, then **Save** in Supabase.

## 3. Supabase Dashboard

1. In [Supabase](https://supabase.com/dashboard): select your project → **Authentication** → **Providers** → **Google**.
2. Enable **Google** (toggle on).
3. Paste the **Client ID** and **Client secret** from Google Cloud into the Supabase fields (step 2 above).
4. Optionally, if Supabase has a field for your app’s redirect URL, add:
   - **`powplan://auth/callback`**  
   This is where Supabase sends the user after Google sign-in so the app can exchange the code for a session.

Save the provider.

5. **Add the app redirect URL** (required for OAuth to succeed):  
   Go to **Authentication → URL Configuration**. Under **Redirect URLs**, add:
   - **`powplan://auth/callback`**  
   Click **Add** / **Save**. Without this, Supabase can reject the OAuth flow.

No extra env vars are required in the app; Supabase handles the OAuth URLs.

## 4. App flow

- On the login screen, the user taps **Sign in with Google**.
- The app opens the Supabase Google OAuth URL in the in-app browser.
- After the user signs in with Google, Supabase redirects to `powplan://auth/callback?code=...`.
- The app exchanges the `code` for a session via `exchangeCodeForSession(code)` and then redirects to Home.

If the app was closed and the user opens it from the redirect link, the **auth/callback** screen runs the same exchange and then navigates to Home.

---

## Troubleshooting

**"Unsupported provider: provider is not enabled" (400)**  

1. **Add the app redirect URL**  
   Go to **Authentication → URL Configuration**. Under **Redirect URLs**, add **`powplan://auth/callback`** and save. Supabase requires this for third-party OAuth; if it’s missing, the flow can fail with this error.

2. **Same project as the app**  
   Your app uses the project in `.env` (e.g. `https://jpiwmptkszxzuymwgxoi.supabase.co`). In the dashboard, confirm you’re in that project (check the URL or project name). If you have multiple projects, enable Google in the one that matches your app’s `EXPO_PUBLIC_SUPABASE_URL`.

3. **Provider saved**  
   In **Authentication → Providers → Google**: ensure the **Google** toggle is **on**, **Client IDs** and **Client secret** are filled in, and you clicked the green **Save** button. Try turning Google **off** → Save → **on** again → Save, then retry.

4. **Confirm project in the dashboard**  
   When you’re on **Sign In / Providers → Google**, the browser URL should look like `…/project/jpiwmptkszxzuymwgxoi/auth/providers…` (same ref as in your `.env`). If you have multiple projects or orgs, switch to the project that matches `EXPO_PUBLIC_SUPABASE_URL`.

5. **If it still fails**  
   The app uses PKCE (`flowType: 'pkce'` in the Supabase client) for mobile OAuth. If the error persists, try the same “Sign in with Google” in a **development build** (not Expo Go) after a full restart, or contact Supabase support with your project ref and the exact error; it can be a dashboard/config propagation issue on their side.
