import React, { useContext, useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { AppContext } from '../../context/AppContext';
import { Button } from '../../components/Button/Button';
import './Settings.css';

export const Settings = () => {
  const { preferences, updatePreferences } = useContext(AppContext);
  const [emailNotifs, setEmailNotifs] = useState(preferences?.emailNotifs ?? true);
  const [taskReminders, setTaskReminders] = useState(preferences?.taskReminders ?? true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    setEmailNotifs(preferences?.emailNotifs ?? true);
    setTaskReminders(preferences?.taskReminders ?? true);
  }, [preferences]);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    updatePreferences({ emailNotifs, taskReminders });
    setStatusMessage('Preferences updated successfully!');
    setTimeout(() => setStatusMessage(''), 3000);
  };

  return (
    <div className="container settings-page">
      <div className="page-header">
        <span className="section-subtitle">PLATFORM PREFERENCES</span>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and notification preferences.</p>
      </div>

      {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

      <div className="settings-grid card">
        <form onSubmit={handleSavePreferences} className="settings-form">
          <section className="settings-section">
            <h3>Notification Preferences</h3>
            <div className="setting-row">
              <div>
                <span className="setting-title">Email Notifications</span>
                <p className="setting-desc">Receive email summaries when team invitations arrive.</p>
              </div>
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={(e) => setEmailNotifs(e.target.checked)}
                className="setting-toggle"
              />
            </div>

            <div className="setting-row">
              <div>
                <span className="setting-title">Task Reminders</span>
                <p className="setting-desc">Show notification badges for pending project tasks.</p>
              </div>
              <input
                type="checkbox"
                checked={taskReminders}
                onChange={(e) => setTaskReminders(e.target.checked)}
                className="setting-toggle"
              />
            </div>
          </section>

          <div className="form-actions">
            <Button type="submit" variant="copper" icon={Save}>
              Save Preferences
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
