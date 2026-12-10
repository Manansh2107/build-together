const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client';

export const getConfiguredGoogleClientId = () => {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
};

export const loadGoogleGsiScript = () => {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google);
      return;
    }

    const existingScript = document.querySelector(`script[src="${GOOGLE_GSI_SRC}"]`);
    if (existingScript) {
      const start = Date.now();
      const poll = setInterval(() => {
        if (window.google?.accounts?.oauth2) {
          clearInterval(poll);
          resolve(window.google);
        } else if (Date.now() - start > 8000) {
          clearInterval(poll);
          reject(new Error('Google Sign-In script took too long to load. Check your internet connection.'));
        }
      }, 100);
      return;
    }

    const script = document.createElement('script');
    script.src = GOOGLE_GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.oauth2) {
        resolve(window.google);
      } else {
        reject(new Error('Google OAuth2 client failed to initialize.'));
      }
    };
    script.onerror = () => {
      reject(new Error('Could not load Google Sign-In SDK. Check your network or ad-blocker.'));
    };
    document.head.appendChild(script);
  });
};

/**
 * Opens the real Google OAuth 2.0 account chooser popup (accounts.google.com)
 * and fetches the authenticated user's profile (name, email, picture, sub).
 */
export const signInWithRealGoogle = async () => {
  const clientId = getConfiguredGoogleClientId();
  if (!clientId) {
    throw new Error(
      'Google Sign-In is not configured yet. Add VITE_GOOGLE_CLIENT_ID to your .env file (with http://localhost:5173 as an Authorized JavaScript origin) and restart npm run dev.'
    );
  }

  const google = await loadGoogleGsiScript();

  const tokenResponse = await new Promise((resolve, reject) => {
    let settled = false;
    const client = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid profile email',
      callback: (response) => {
        if (settled) return;
        settled = true;
        if (response?.error) {
          reject(new Error(response.error_description || response.error || 'Google authentication failed.'));
          return;
        }
        if (!response?.access_token) {
          reject(new Error('No access token returned by Google.'));
          return;
        }
        resolve(response);
      },
      error_callback: (err) => {
        if (settled) return;
        settled = true;
        if (err?.type === 'popup_closed') {
          reject(new Error('Google sign-in popup was closed before completing login.'));
        } else if (err?.type === 'popup_failed_to_open') {
          reject(new Error('Popup blocked by browser. Please allow popups for this site and try again.'));
        } else {
          reject(new Error(err?.message || 'Google sign-in failed to start.'));
        }
      },
    });

    client.requestAccessToken({ prompt: 'select_account' });
  });

  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      Authorization: `Bearer ${tokenResponse.access_token}`,
    },
  });

  if (!userInfoRes.ok) {
    throw new Error('Failed to fetch your Google profile details.');
  }

  const profile = await userInfoRes.json();
  return {
    name: profile.name || profile.given_name || 'Google User',
    email: profile.email,
    avatar: profile.picture || '',
    googleId: profile.sub,
    emailVerified: Boolean(profile.email_verified),
    verifiedGoogle: true,
  };
};
