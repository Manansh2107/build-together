import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Github,
  CheckCircle2,
  ShieldCheck,
  Search,
  Loader2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../Button/Button';
import './SocialAuthModal.css';

export const GoogleLogo = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const PRESET_GITHUB_ACCOUNTS = [
  {
    name: 'The Octocat',
    githubUsername: 'octocat',
    email: 'octocat@users.noreply.github.com',
    avatar: 'https://avatars.githubusercontent.com/u/583231?v=4',
    githubUrl: 'https://github.com/octocat',
    bio: 'Open source builder and GitHub campus contributor.',
  },
  {
    name: 'Arjun Mehta',
    githubUsername: 'arjunmehta-dev',
    email: 'arjun.mehta@users.noreply.github.com',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    githubUrl: 'https://github.com/arjunmehta-dev',
    bio: 'Full-stack student developer building React & Node.js campus tools.',
  },
];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export const SocialAuthModal = ({
  provider,
  mode = 'signin',
  existingUsers = [],
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState('choose'); // 'choose' | 'consent'
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [githubInput, setGithubInput] = useState('');
  const [consentEmail, setConsentEmail] = useState('');
  const [isFetchingGithub, setIsFetchingGithub] = useState(false);
  const [offlineFallbackUser, setOfflineFallbackUser] = useState('');
  const [error, setError] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  useEffect(() => {
    if (!provider) return;
    setStep('choose');
    setSelectedAccount(null);
    setGithubInput('');
    setConsentEmail('');
    setOfflineFallbackUser('');
    setError('');
    setIsFetchingGithub(false);
    setIsAuthorizing(false);
  }, [provider]);

  useEffect(() => {
    if (!provider) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isAuthorizing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [provider, isAuthorizing, onClose]);

  const githubAccounts = useMemo(() => {
    const savedGithub = existingUsers
      .filter((u) => u.authProvider === 'github' || u.githubUsername)
      .map((u) => ({
        name: u.name,
        githubUsername: u.githubUsername || u.email.split('@')[0],
        email: u.email,
        avatar: u.avatar,
        githubUrl: u.githubUrl || (u.githubUsername ? `https://github.com/${u.githubUsername}` : undefined),
        bio: u.bio,
        saved: true,
      }));

    const seen = new Set(savedGithub.map((a) => (a.githubUsername || '').toLowerCase()));
    const merged = [...savedGithub];
    for (const preset of PRESET_GITHUB_ACCOUNTS) {
      if (!seen.has(preset.githubUsername.toLowerCase())) {
        merged.push(preset);
      }
    }
    return merged;
  }, [existingUsers]);

  if (provider !== 'github') return null;

  const handleSelectAccount = (account) => {
    setError('');
    setSelectedAccount(account);
    setConsentEmail(account.email || '');
    setStep('consent');
  };

  const handleGithubLookup = async (e) => {
    e.preventDefault();
    setError('');
    setOfflineFallbackUser('');

    const username = githubInput.trim().replace(/^@/, '');
    if (!username) {
      setError('Please enter a GitHub username (e.g. octocat).');
      return;
    }
    if (!GITHUB_USERNAME_REGEX.test(username)) {
      setError('Enter a valid GitHub username (letters, numbers, and single hyphens only).');
      return;
    }

    setIsFetchingGithub(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/vnd.github+json' },
      });

      if (response.status === 404) {
        setError(`GitHub user "@${username}" was not found. Check the spelling or choose a saved account below.`);
        setIsFetchingGithub(false);
        return;
      }

      if (!response.ok) {
        throw new Error(`GitHub API returned ${response.status}`);
      }

      const data = await response.json();
      const account = {
        name: data.name || data.login,
        githubUsername: data.login,
        email: data.email || `${data.login.toLowerCase()}@users.noreply.github.com`,
        avatar: data.avatar_url,
        githubUrl: data.html_url,
        bio: data.bio || `GitHub developer (@${data.login})`,
        publicRepos: data.public_repos,
        followers: data.followers,
        verifiedFromApi: true,
      };
      setSelectedAccount(account);
      setConsentEmail(account.email);
      setStep('consent');
    } catch {
      setOfflineFallbackUser(username);
      setError(
        `Could not reach GitHub right now (offline or rate-limited). You can still continue locally as "@${username}".`
      );
    } finally {
      clearTimeout(timeoutId);
      setIsFetchingGithub(false);
    }
  };

  const handleOfflineGithubContinue = () => {
    const username = offlineFallbackUser || githubInput.trim().replace(/^@/, '');
    if (!username) return;
    setError('');
    const account = {
      name: username,
      githubUsername: username,
      email: `${username.toLowerCase()}@users.noreply.github.com`,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
      githubUrl: `https://github.com/${username}`,
      bio: `GitHub developer (@${username})`,
    };
    setSelectedAccount(account);
    setConsentEmail(account.email);
    setStep('consent');
  };

  const handleAuthorize = () => {
    if (!selectedAccount) return;
    setError('');

    const finalEmail = (consentEmail || selectedAccount.email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(finalEmail)) {
      setError('Please provide a valid email address for your BuildTogether profile.');
      return;
    }

    setIsAuthorizing(true);
    setTimeout(() => {
      onComplete('github', {
        ...selectedAccount,
        email: finalEmail,
      });
      setIsAuthorizing(false);
    }, 350);
  };

  return (
    <div
      className="social-modal-overlay"
      onClick={() => {
        if (!isAuthorizing) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-auth-title"
    >
      <div className="social-modal-card card" onClick={(e) => e.stopPropagation()}>
        <div className="social-modal-topbar">
          <div className="social-provider-pill">
            <Github size={18} />
            <span>GitHub OAuth</span>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isAuthorizing}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="social-modal-header">
          <h2 id="social-auth-title">
            {step === 'consent'
              ? 'Authorize BuildTogether'
              : mode === 'signup'
              ? 'Continue with GitHub'
              : 'Sign in with GitHub'}
          </h2>
          <p className="social-modal-subtitle">
            {step === 'choose'
              ? 'Enter any GitHub username or choose a developer account'
              : `Review permissions before ${mode === 'signup' ? 'creating your account' : 'signing in'}`}
          </p>
        </div>

        {error && (
          <div className="social-error-box">
            <AlertCircle size={16} />
            <div>
              <span>{error}</span>
              {offlineFallbackUser && step === 'choose' && (
                <button
                  type="button"
                  className="offline-continue-link"
                  onClick={handleOfflineGithubContinue}
                >
                  Continue locally as @{offlineFallbackUser} →
                </button>
              )}
            </div>
          </div>
        )}

        {step === 'choose' && (
          <div className="github-auth-step">
            <form onSubmit={handleGithubLookup} className="github-lookup-form">
              <label htmlFor="github-username-input" className="github-input-label">
                GitHub Username
              </label>
              <div className="github-input-row">
                <span className="github-at-prefix">@</span>
                <input
                  id="github-username-input"
                  type="text"
                  value={githubInput}
                  onChange={(e) => setGithubInput(e.target.value)}
                  placeholder="e.g. octocat, gaearon, or your handle"
                  autoFocus
                />
                <Button type="submit" variant="copper" size="sm" disabled={isFetchingGithub}>
                  {isFetchingGithub ? <Loader2 size={16} className="spin-icon" /> : <Search size={16} />}
                  {isFetchingGithub ? 'Looking up...' : 'Continue'}
                </Button>
              </div>
              <span className="github-helper-text">
                Fetches your public GitHub profile &amp; avatar live via GitHub API.
              </span>
            </form>

            <div className="social-mini-divider">
              <span>or pick a GitHub profile</span>
            </div>

            <div className="social-accounts-list">
              {githubAccounts.map((acc) => (
                <button
                  key={acc.githubUsername}
                  type="button"
                  className="social-account-item"
                  onClick={() => handleSelectAccount(acc)}
                >
                  <img
                    src={acc.avatar}
                    alt={acc.name}
                    className="social-account-avatar"
                    referrerPolicy="no-referrer"
                  />
                  <div className="social-account-meta">
                    <span className="social-account-name">
                      {acc.name}
                      {acc.saved && <span className="saved-account-tag">Saved</span>}
                    </span>
                    <span className="social-account-sub">@{acc.githubUsername}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'consent' && selectedAccount && (
          <div className="social-consent-view">
            <div className="consent-profile-card">
              <img
                src={selectedAccount.avatar}
                alt={selectedAccount.name}
                className="consent-avatar"
                referrerPolicy="no-referrer"
              />
              <div className="consent-profile-info">
                <div className="consent-name-row">
                  <strong>{selectedAccount.name}</strong>
                  {selectedAccount.verifiedFromApi && (
                    <span className="verified-gh-pill">
                      <CheckCircle2 size={12} /> GitHub Verified
                    </span>
                  )}
                </div>
                <span className="consent-sub">
                  @{selectedAccount.githubUsername}
                  {typeof selectedAccount.publicRepos === 'number' &&
                    ` • ${selectedAccount.publicRepos} repos • ${selectedAccount.followers} followers`}
                </span>
                {selectedAccount.githubUrl && (
                  <a
                    href={selectedAccount.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="consent-gh-link"
                  >
                    View GitHub Profile <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>

            <div className="social-field" style={{ marginTop: '0.9rem' }}>
              <label htmlFor="consent-email-input">Profile Email for BuildTogether</label>
              <input
                id="consent-email-input"
                type="email"
                value={consentEmail}
                onChange={(e) => setConsentEmail(e.target.value)}
                placeholder="student@university.edu"
                required
              />
            </div>

            <div className="consent-permissions">
              <div className="consent-perm-title">
                <ShieldCheck size={16} />
                <span>BuildTogether will receive access to:</span>
              </div>
              <ul>
                <li>Your display name and profile avatar</li>
                <li>Your email address ({consentEmail || selectedAccount.email})</li>
                <li>Your public GitHub handle (@{selectedAccount.githubUsername})</li>
              </ul>
            </div>

            <div className="social-modal-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setError('');
                  setStep('choose');
                }}
                disabled={isAuthorizing}
              >
                Switch Account
              </Button>
              <Button
                type="button"
                variant="copper"
                onClick={handleAuthorize}
                disabled={isAuthorizing}
              >
                {isAuthorizing ? (
                  <>
                    <Loader2 size={16} className="spin-icon" />
                    Connecting...
                  </>
                ) : (
                  'Authorize BuildTogether'
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialAuthModal;
