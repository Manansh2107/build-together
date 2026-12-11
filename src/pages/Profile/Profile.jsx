import React, { useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Award, Clock, Mail, Edit, Save, Check, FolderKanban, Github, Star, GitFork, ExternalLink, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { AppContext } from '../../context/AppContext';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { ProjectCard } from '../../components/ProjectCard/ProjectCard';
import { GoogleLogo } from '../../components/SocialAuthModal/SocialAuthModal';
import { fetchGithubUserWithRepos } from '../../services/githubApi';
import './Profile.css';

export const Profile = () => {
  const { id } = useParams();
  const { currentUser, users, projects, updateProfile } = useContext(AppContext);

  // Determine targeted profile
  const targetUser = id ? users.find(u => u.id === id) || currentUser : currentUser;
  const isSelf = !id || (currentUser && targetUser?.id === currentUser?.id);

  const [activeTab, setActiveTab] = useState('about');
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Live GitHub Profile & Repositories REST API state
  const [githubLookupInput, setGithubLookupInput] = useState(
    () => targetUser?.githubUsername || 'Manansh2107'
  );
  const [githubQueryUser, setGithubQueryUser] = useState(
    () => targetUser?.githubUsername || 'Manansh2107'
  );
  const [githubData, setGithubData] = useState(null);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState('');
  const [githubRetryTick, setGithubRetryTick] = useState(0);

  // Form state for self-editing
  const [editForm, setEditForm] = useState({
    name: targetUser?.name || '',
    phone: targetUser?.phone || '9876543210',
    course: targetUser?.course || '',
    year: targetUser?.year || '',
    bio: targetUser?.bio || '',
    skills: (targetUser?.skills || []).join(', '),
    interests: (targetUser?.interests || []).join(', '),
    availability: targetUser?.availability || '10 hrs/week'
  });

  useEffect(() => {
    if (!targetUser) return;
    setEditForm({
      name: targetUser.name || '',
      phone: targetUser.phone || '9876543210',
      course: targetUser.course || '',
      year: targetUser.year || '',
      bio: targetUser.bio || '',
      skills: (targetUser.skills || []).join(', '),
      interests: (targetUser.interests || []).join(', '),
      availability: targetUser.availability || '10 hrs/week'
    });
    const nextGh = targetUser.githubUsername || 'Manansh2107';
    setGithubLookupInput(nextGh);
    setGithubQueryUser(nextGh);
    setIsEditing(false);
    setEditError('');
  }, [targetUser?.id]);

  useEffect(() => {
    if (activeTab !== 'github' || !githubQueryUser) return;
    const controller = new AbortController();
    setGithubLoading(true);
    setGithubError('');

    fetchGithubUserWithRepos(githubQueryUser, { signal: controller.signal })
      .then((res) => setGithubData(res))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setGithubError(err?.message || 'Unable to load GitHub data.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setGithubLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeTab, githubQueryUser, githubRetryTick]);

  const handleGithubLookupSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const cleaned = githubLookupInput.trim().replace(/^@/, '');
      if (!cleaned) {
        setGithubError('Please enter a GitHub username.');
        return;
      }
      if (cleaned === githubQueryUser) {
        setGithubRetryTick((t) => t + 1);
      } else {
        setGithubQueryUser(cleaned);
      }
    },
    [githubLookupInput, githubQueryUser]
  );

  if (!targetUser) {
    return (
      <div className="container profile-page">
        <div className="empty-state card">
          <h2>Profile Not Found</h2>
          <Link to="/explore"><Button variant="copper">Back to Explore</Button></Link>
        </div>
      </div>
    );
  }

  // Filter projects associated with target user
  const userProjects = useMemo(
    () =>
      projects.filter(
        (p) => p.ownerId === targetUser.id || p.members.some((m) => m.id === targetUser.id)
      ),
    [projects, targetUser.id]
  );

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setEditError('');

    if (!editForm.name.trim() || /\d/.test(editForm.name)) {
      setEditError('Please enter a valid Full Name (letters only).');
      return;
    }

    const phoneDigits = (editForm.phone || '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setEditError('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    const skillsArray = editForm.skills.split(',').map(s => s.trim()).filter(Boolean);
    const interestsArray = editForm.interests.split(',').map(i => i.trim()).filter(Boolean);

    updateProfile({
      name: editForm.name.trim(),
      phone: phoneDigits,
      course: editForm.course.trim(),
      year: editForm.year,
      bio: editForm.bio.trim(),
      availability: editForm.availability.trim(),
      skills: skillsArray,
      interests: interestsArray
    });

    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="container profile-page">
      {/* Profile Header Banner */}
      <div className="profile-header-card card">
        <div className="profile-banner-top" />
        <div className="profile-header-content">
          <div className="profile-avatar-wrap">
            <img
              src={targetUser.avatar || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80"}
              alt={targetUser.name}
              className="profile-avatar"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="profile-main-info">
            <div className="profile-title-row">
              <h1 className="profile-name">{targetUser.name}</h1>
              {isSelf && !isEditing && (
                <Button variant="outline" size="sm" icon={Edit} onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </div>

            <p className="profile-course">{targetUser.course} • {targetUser.year}</p>

            <div className="profile-badges-row">
              <span className="badge badge-evergreen">
                <Award size={13} /> {targetUser.experienceLevel || 'Intermediate'}
              </span>
              <span className="badge badge-copper">
                <Clock size={13} /> {targetUser.availability || '10 hrs/week'}
              </span>
              <span className="badge badge-tech">
                <Mail size={13} /> {targetUser.email}
              </span>
              {targetUser.authProvider === 'google' && (
                <span className="badge badge-tech">
                  <GoogleLogo size={13} /> Google Connected
                </span>
              )}
              {targetUser.authProvider === 'github' && (
                <a
                  href={targetUser.githubUrl || (targetUser.githubUsername ? `https://github.com/${targetUser.githubUsername}` : 'https://github.com')}
                  target="_blank"
                  rel="noreferrer"
                  className="badge badge-tech"
                  style={{ textDecoration: 'none' }}
                >
                  <Github size={13} /> @{targetUser.githubUsername || 'github'}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {saveSuccess && <div className="alert alert-success">Profile updated successfully!</div>}

      {/* Editing Mode */}
      {isSelf && isEditing ? (
        <div className="card edit-profile-card">
          <div className="section-header-flex">
            <h2>Edit Profile Information</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsEditing(false);
                setEditError('');
              }}
            >
              Cancel
            </Button>
          </div>

          {editError && <div className="alert alert-error">{editError}</div>}

          <form onSubmit={handleSaveProfile} className="edit-profile-form">
            <div className="grid-2">
              <Input
                label="Full Name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                isNameInput={true}
                helperText="Letters only (numbers disallowed)."
                required
              />
              <Input
                label="Mobile Number (Indian 10-digit)"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                isPhoneInput={true}
                helperText="Exactly 10 digits (e.g. 9876543210)."
                required
              />
            </div>

            <div className="grid-2">
              <Input
                label="Course / Branch"
                value={editForm.course}
                onChange={(e) => setEditForm({ ...editForm, course: e.target.value })}
                required
              />
              <Input
                label="Year of Study"
                type="select"
                value={editForm.year}
                onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                options={['1st Year', '2nd Year', '3rd Year', '4th Year']}
              />
            </div>

            <Input
              label="Availability"
              value={editForm.availability}
              onChange={(e) => setEditForm({ ...editForm, availability: e.target.value })}
              placeholder="e.g. 10-15 hrs/week"
            />

            <Input
              label="Bio"
              type="textarea"
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              rows={3}
            />

            <Input
              label="Skills (comma separated)"
              value={editForm.skills}
              onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
            />

            <Input
              label="Interests (comma separated)"
              value={editForm.interests}
              onChange={(e) => setEditForm({ ...editForm, interests: e.target.value })}
            />

            <div className="form-actions">
              <Button type="submit" variant="copper" icon={Save}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      ) : (
        /* Normal View Tabs */
        <div className="profile-tabs-container">
          <div className="profile-tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => setActiveTab('about')}
            >
              About
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
              onClick={() => setActiveTab('skills')}
            >
              Skills & Interests
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
              onClick={() => setActiveTab('projects')}
            >
              Projects ({userProjects.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'github' ? 'active' : ''}`}
              onClick={() => setActiveTab('github')}
            >
              GitHub Portfolio
            </button>
          </div>

          <div className="tab-content card">
            {activeTab === 'about' && (
              <div className="tab-pane">
                <h3>About Student</h3>
                <p className="profile-bio-text">{targetUser.bio}</p>
                <div className="profile-details-list">
                  <div className="detail-item">
                    <span className="detail-label">Email:</span>
                    <span>{targetUser.email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Phone:</span>
                    <span>{targetUser.phone ? `+91 ${targetUser.phone}` : 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Course:</span>
                    <span>{targetUser.course}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Year:</span>
                    <span>{targetUser.year}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Weekly Availability:</span>
                    <span>{targetUser.availability || '10 hrs/week'}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="tab-pane">
                <h3>Skills & Competencies</h3>
                <div className="tags-flex margin-bottom-lg">
                  {(targetUser.skills || []).map((skill, i) => (
                    <span key={i} className="badge badge-tech">{skill}</span>
                  ))}
                </div>

                <h3>Project Interests</h3>
                <div className="tags-flex">
                  {(targetUser.interests || []).map((int, i) => (
                    <span key={i} className="badge badge-copper">{int}</span>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="tab-pane">
                {userProjects.length > 0 ? (
                  <div className="grid-2">
                    {userProjects.map(p => (
                      <ProjectCard key={p.id} project={p} />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <FolderKanban size={36} className="empty-state-icon" />
                    <p>No projects associated with this student yet.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'github' && (
              <div className="tab-pane">
                <div className="github-lookup-header">
                  <div>
                    <h3>Live GitHub Profile & Repositories</h3>
                    <p className="github-lookup-sub">
                      Fetch live public repositories using the GitHub REST API.
                    </p>
                  </div>
                  <form onSubmit={handleGithubLookupSubmit} className="github-lookup-form">
                    <input
                      type="text"
                      value={githubLookupInput}
                      onChange={(e) => setGithubLookupInput(e.target.value)}
                      placeholder="GitHub username (e.g. octocat)"
                      className="github-lookup-input"
                      aria-label="GitHub username"
                    />
                    <Button type="submit" variant="copper" size="sm">
                      Fetch Repos
                    </Button>
                  </form>
                </div>

                {githubLoading ? (
                  <div className="github-api-state" role="status">
                    <Loader2 size={24} className="github-api-spinner" />
                    <span>Loading GitHub profile for @{githubQueryUser}...</span>
                  </div>
                ) : githubError ? (
                  <div className="empty-state" role="alert">
                    <AlertCircle size={36} className="github-api-error-icon" />
                    <h4>Could not load GitHub profile</h4>
                    <p className="empty-state-desc">{githubError}</p>
                    <Button
                      variant="copper"
                      size="sm"
                      icon={RefreshCw}
                      onClick={() => setGithubRetryTick((t) => t + 1)}
                    >
                      Retry
                    </Button>
                  </div>
                ) : githubData ? (
                  <div className="github-profile-result">
                    <div className="github-user-summary">
                      <img
                        src={githubData.user.avatar_url}
                        alt={githubData.user.login}
                        className="github-user-avatar"
                      />
                      <div>
                        <h4>{githubData.user.name || githubData.user.login}</h4>
                        <p className="github-user-handle">
                          @{githubData.user.login} • {githubData.user.public_repos} public repos • {githubData.user.followers} followers
                        </p>
                      </div>
                      <a
                        href={githubData.user.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ marginLeft: 'auto' }}
                      >
                        Open GitHub <ExternalLink size={14} />
                      </a>
                    </div>

                    {githubData.repos.length > 0 ? (
                      <div className="grid-2">
                        {githubData.repos.map((repo) => (
                          <div key={repo.id} className="card github-mini-repo">
                            <div className="github-mini-top">
                              <a href={repo.html_url} target="_blank" rel="noreferrer" className="github-mini-name">
                                {repo.name}
                              </a>
                              <span className="badge badge-evergreen">{repo.language || 'Code'}</span>
                            </div>
                            <p className="github-mini-desc">
                              {repo.description || 'No description available.'}
                            </p>
                            <div className="github-mini-stats">
                              <span><Star size={13} /> {repo.stargazers_count}</span>
                              <span><GitFork size={13} /> {repo.forks_count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        <Github size={32} className="empty-state-icon" />
                        <p>No public repositories found for @{githubData.user.login}.</p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
