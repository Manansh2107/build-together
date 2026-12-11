import React, { createContext, useState, useEffect, useCallback } from 'react';
import { initialUsers } from '../data/users';
import { initialProjects } from '../data/projects';
import { initialTasks } from '../data/tasks';
import { initialNotifications } from '../data/notifications';
import { useToast } from './ToastContext';

export const AppContext = createContext();

const REAL_USER_PROFILES = {
  'user-1': {
    name: 'Manansh Goyal',
    email: 'manansh.goyal@university.edu',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
  },
  'user-2': {
    name: 'Himanshu Sharma',
    email: 'himanshu.sharma@university.edu',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
  'user-3': {
    name: 'Shreyansh Verma',
    email: 'shreyansh.verma@university.edu',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  },
  'user-4': {
    name: 'Aarav Panjeta',
    email: 'aarav.panjeta@university.edu',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  },
  'user-5': {
    name: 'Manu Gupta',
    email: 'manu.gupta@university.edu',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
  },
  'user-6': {
    name: 'Priya Patel',
    email: 'priya.patel@university.edu',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
  },
};

const sanitizeUser = (u) => {
  if (!u) return u;
  if (REAL_USER_PROFILES[u.id]) {
    return {
      ...u,
      name: REAL_USER_PROFILES[u.id].name,
      email: REAL_USER_PROFILES[u.id].email,
      avatar: REAL_USER_PROFILES[u.id].avatar,
    };
  }
  // If user has an old cartoon avatar, upgrade to high quality portrait
  if (!u.avatar || u.avatar.includes('dicebear')) {
    return {
      ...u,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    };
  }
  return u;
};

const sanitizeProjects = (projList) => {
  return projList.map(p => ({
    ...p,
    members: (p.members || []).map(m => {
      const realProfile = REAL_USER_PROFILES[m.id];
      return {
        ...m,
        name: realProfile ? realProfile.name : m.name,
        avatar: realProfile ? realProfile.avatar : (m.avatar && !m.avatar.includes('dicebear') ? m.avatar : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80')
      };
    })
  }));
};

export const AppProvider = ({ children }) => {
  const { addToast } = useToast();
  // Always start locked on page load/reload so the user must sign in first
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      localStorage.removeItem('bt_user');
    } catch (err) {
      console.error('Error clearing stored session on reload:', err);
    }
    return null;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('bt_users');
    const list = saved ? JSON.parse(saved) : initialUsers;
    return list.map(sanitizeUser);
  });

  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('bt_projects');
    const list = saved ? JSON.parse(saved) : initialProjects;
    return sanitizeProjects(list);
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('bt_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('bt_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem('bt_activities');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [invitations, setInvitations] = useState(() => {
    try {
      const saved = localStorage.getItem('bt_invitations');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('bt_preferences');
      return saved ? JSON.parse(saved) : { emailNotifs: true, taskReminders: true };
    } catch {
      return { emailNotifs: true, taskReminders: true };
    }
  });

  // Auto-upgrade legacy localStorage mock data if older cartoon or incomplete dataset is detected
  useEffect(() => {
    try {
      const storedProjects = localStorage.getItem('bt_projects');
      if (storedProjects && (storedProjects.includes('dicebear') || storedProjects.includes('PanjetaBoy') || !storedProjects.includes('proj-6'))) {
        setProjects(initialProjects);
        setTasks(initialTasks);
        setNotifications(initialNotifications);
        setUsers(initialUsers);
        localStorage.setItem('bt_projects', JSON.stringify(initialProjects));
        localStorage.setItem('bt_tasks', JSON.stringify(initialTasks));
        localStorage.setItem('bt_notifications', JSON.stringify(initialNotifications));
        localStorage.setItem('bt_users', JSON.stringify(initialUsers));
      }
    } catch (e) {
      console.error('Error during data upgrade:', e);
    }
  }, []);

  // Clear any legacy session key; session remains in memory so reloading locks the site again
  useEffect(() => {
    if (!currentUser) {
      localStorage.removeItem('bt_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('bt_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bt_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('bt_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('bt_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('bt_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('bt_invitations', JSON.stringify(invitations));
  }, [invitations]);

  useEffect(() => {
    localStorage.setItem('bt_preferences', JSON.stringify(preferences));
  }, [preferences]);

  const logActivity = (projectId, message, type = 'project') => {
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      projectId,
      message,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' • Today',
    };
    setActivities(prev => [entry, ...prev]);
  };

  // Recalculate project progress whenever tasks change
  useEffect(() => {
    setProjects(prevProjects => {
      let updated = false;
      const nextProjects = prevProjects.map(proj => {
        const projTasks = tasks.filter(t => t.projectId === proj.id);
        const total = projTasks.length;
        const completed = projTasks.filter(t => t.status === 'completed').length;
        const calcProgress = total > 0 ? Math.round((completed / total) * 100) : 0;

        if (calcProgress !== proj.progress) {
          updated = true;
          return { ...proj, progress: calcProgress };
        }
        return proj;
      });
      return updated ? nextProjects : prevProjects;
    });
  }, [tasks]);

  // Email Format Validation Helper
  const isValidEmail = (email) => {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  };

  // User Actions
  const loginUser = (email, password) => {
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    if (!cleanEmail) {
      return { success: false, message: 'Please enter your email address.' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email format (e.g. student@university.edu).' };
    }
    if (!password) {
      return { success: false, message: 'Please enter your password.' };
    }

    const found = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      return {
        success: false,
        message: 'No account found with this email. Please check your email address or Sign Up.'
      };
    }

    const expectedPassword = found.password || 'password123';
    if (password !== expectedPassword) {
      return {
        success: false,
        message: 'Incorrect password. Please verify your password and try again.'
      };
    }

    setCurrentUser(found);
    addToast(`Welcome back, ${found.name}!`, 'success');
    return { success: true, user: found };
  };

  const signupUser = (userData) => {
    const cleanEmail = (userData.email || '').trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, message: 'Email address is required.' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email format (e.g. student@university.edu).' };
    }

    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, message: 'An account with this email address already exists. Please sign in instead.' };
    }

    const realPortraits = [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80"
    ];
    const assignedAvatar = realPortraits[Math.floor(Math.random() * realPortraits.length)];

    const newUser = {
      id: "user-" + Date.now(),
      name: userData.name || "New Student",
      email: cleanEmail,
      phone: userData.phone || "9876543210",
      password: userData.password || "password123",
      avatar: assignedAvatar,
      course: userData.course || "Computer Science",
      year: userData.year || "2nd Year",
      bio: userData.bio || "Enthusiastic student builder.",
      skills: userData.skills || ["JavaScript", "React"],
      interests: userData.interests || ["Web Projects"],
      projectsCreated: [],
      projectsJoined: [],
      availability: "10 hrs/week",
      experienceLevel: "Beginner"
    };
    setCurrentUser(newUser);
    setUsers(prev => [...prev, newUser]);
    addToast(`Account created! Welcome, ${newUser.name}.`, 'success');
    return { success: true, user: newUser };
  };

  const loginWithProvider = (provider, profileData = {}) => {
    const normalizedProvider = (provider || 'google').toLowerCase();
    const defaultName = normalizedProvider === 'google' ? 'Google Student' : 'GitHub Student';
    const cleanName = (profileData.name || defaultName).trim();
    const cleanGithubUsername = (profileData.githubUsername || '').trim();
    const fallbackEmail = cleanGithubUsername
      ? `${cleanGithubUsername.toLowerCase()}@users.noreply.github.com`
      : `${normalizedProvider}.user@university.edu`;
    const cleanEmail = (profileData.email || fallbackEmail).trim().toLowerCase();

    const defaultAvatar = normalizedProvider === 'google'
      ? 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80'
      : 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80';

    const existing = users.find((u) => {
      if (u.email && u.email.toLowerCase() === cleanEmail) return true;
      if (
        normalizedProvider === 'github' &&
        cleanGithubUsername &&
        u.githubUsername &&
        u.githubUsername.toLowerCase() === cleanGithubUsername.toLowerCase()
      ) {
        return true;
      }
      return false;
    });

    if (existing) {
      const updatedUser = {
        ...existing,
        name: profileData.name ? cleanName : existing.name,
        avatar: profileData.avatar || existing.avatar || defaultAvatar,
        bio: profileData.bio || existing.bio,
        authProvider: normalizedProvider,
        ...(profileData.googleId ? { googleId: profileData.googleId } : {}),
        ...(profileData.verifiedGoogle ? { verifiedGoogle: true } : {}),
        ...(cleanGithubUsername ? { githubUsername: cleanGithubUsername } : {}),
        ...(profileData.githubUrl ? { githubUrl: profileData.githubUrl } : {}),
      };
      setUsers(prev => prev.map(u => (u.id === existing.id ? updatedUser : u)));
      setCurrentUser(updatedUser);
      return { success: true, user: updatedUser };
    }

    const newUser = {
      id: `user-${normalizedProvider}-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      phone: profileData.phone || '9876543210',
      password: 'password123',
      avatar: profileData.avatar || defaultAvatar,
      course: profileData.course || 'Computer Science & Engineering',
      year: profileData.year || '2nd Year',
      bio:
        profileData.bio ||
        (normalizedProvider === 'github' && cleanGithubUsername
          ? `Developer signed in via GitHub (@${cleanGithubUsername}).`
          : `Student builder signed in via ${normalizedProvider === 'google' ? 'Google' : 'GitHub'}.`),
      skills: profileData.skills || (normalizedProvider === 'github' ? ['Git', 'React', 'JavaScript', 'Open Source'] : ['React', 'JavaScript', 'Node.js']),
      interests: profileData.interests || ['Open Source', 'Web Apps'],
      projectsCreated: [],
      projectsJoined: [],
      availability: '10 hrs/week',
      experienceLevel: 'Intermediate',
      authProvider: normalizedProvider,
      ...(profileData.googleId ? { googleId: profileData.googleId } : {}),
      ...(profileData.verifiedGoogle ? { verifiedGoogle: true } : {}),
      ...(cleanGithubUsername ? { githubUsername: cleanGithubUsername } : {}),
      ...(profileData.githubUrl ? { githubUrl: profileData.githubUrl } : {}),
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { success: true, user: newUser };
  };

  const resetPassword = (email, newPassword) => {
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      return { success: false, message: 'Please enter a valid registered email address.' };
    }

    const found = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!found) {
      return { success: false, message: 'No account registered with this email address.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }

    const updatedUser = { ...found, password: newPassword };
    setUsers(prev => prev.map(u => u.id === found.id ? updatedUser : u));
    if (currentUser && currentUser.id === found.id) {
      setCurrentUser(updatedUser);
    }
    return { success: true, message: 'Password reset successfully! You can now log in with your new password.' };
  };

  const logoutUser = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('bt_user');
    addToast('Signed out successfully.', 'info');
  }, [addToast]);

  const updateProfile = useCallback((updatedFields) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updatedFields };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    addToast('Profile updated!', 'success');
  }, [currentUser, addToast]);

  // Project Actions
  const addProject = (projectData) => {
    if (!currentUser) return null;
    const newId = "proj-" + Date.now();
    const newProj = {
      id: newId,
      title: projectData.title,
      description: projectData.description,
      category: projectData.category || "General",
      technologies: projectData.technologies || ["React", "JavaScript"],
      difficulty: projectData.difficulty || "Intermediate",
      teamSize: Number(projectData.teamSize) || 4,
      members: [
        {
          id: currentUser.id,
          name: currentUser.name,
          role: "Project Lead / Creator",
          avatar: currentUser.avatar
        }
      ],
      requiredSkills: projectData.requiredSkills || ["JavaScript", "UI Design"],
      status: projectData.status || "Open",
      progress: 0,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      createdAt: new Date().toISOString().split('T')[0],
      goal: projectData.goal || "Build a working prototype.",
      additionalInfo: projectData.additionalInfo || "Open to all enthusiastic team members."
    };

    setProjects(prev => [newProj, ...prev]);
    logActivity(newId, `${currentUser.name} created project "${newProj.title}".`, 'project');
    addToast(`Project "${newProj.title}" created!`, 'success');

    // Update current user created projects list
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        projectsCreated: [...(currentUser.projectsCreated || []), newId]
      };
      setCurrentUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    }

    return newId;
  };

  const updateProject = (projectId, updatedFields) => {
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, ...updatedFields } : p));
    if (updatedFields.status) {
      logActivity(
        projectId,
        `${currentUser?.name || 'Project lead'} updated project status to "${updatedFields.status}".`,
        'project'
      );
      addToast(`Project status updated to "${updatedFields.status}".`, 'info');
    } else {
      logActivity(projectId, `${currentUser?.name || 'Project lead'} updated project details.`, 'project');
      addToast('Project details saved.', 'success');
    }
  };

  const deleteProject = (projectId) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
    addToast('Project deleted.', 'info');
    setTasks(prev => prev.filter(t => t.projectId !== projectId));
    setActivities(prev => prev.filter(a => a.projectId !== projectId));
    setInvitations(prev => prev.filter(inv => inv.projectId !== projectId));
    setUsers(prev =>
      prev.map(u => ({
        ...u,
        projectsCreated: (u.projectsCreated || []).filter(id => id !== projectId),
        projectsJoined: (u.projectsJoined || []).filter(id => id !== projectId),
      }))
    );
    if (currentUser) {
      setCurrentUser(prev =>
        prev
          ? {
              ...prev,
              projectsCreated: (prev.projectsCreated || []).filter(id => id !== projectId),
              projectsJoined: (prev.projectsJoined || []).filter(id => id !== projectId),
            }
          : prev
      );
    }
  };

  const leaveProject = (projectId) => {
    if (!currentUser) return { success: false, message: 'Sign in required.' };
    const proj = projects.find(p => p.id === projectId);
    if (!proj) return { success: false, message: 'Project not found.' };
    if (proj.ownerId === currentUser.id) {
      return { success: false, message: 'Project owners cannot leave their own project.' };
    }

    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? { ...p, members: (p.members || []).filter(m => m.id !== currentUser.id) }
          : p
      )
    );
    const updatedUser = {
      ...currentUser,
      projectsJoined: (currentUser.projectsJoined || []).filter(id => id !== projectId),
    };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => (u.id === currentUser.id ? updatedUser : u)));
    logActivity(projectId, `${currentUser.name} left the project team.`, 'team');
    addToast(`You left "${proj.title}".`, 'info');
    return { success: true };
  };

  const inviteTeammate = (projectId, userId, role = 'Collaborator') => {
    const proj = projects.find(p => p.id === projectId);
    const target = users.find(u => u.id === userId);
    if (!proj || !target) return { success: false, message: 'Project or student not found.' };

    const alreadyMember = (proj.members || []).some(m => m.id === userId);
    if (alreadyMember) {
      return { success: false, message: `${target.name} is already a member of this project.` };
    }

    const alreadyInvited = invitations.some(
      inv => inv.projectId === projectId && inv.userId === userId
    );
    if (alreadyInvited) {
      return { success: false, message: `${target.name} has already been invited to ${proj.title}.` };
    }

    const newInvite = {
      id: `inv-${Date.now()}`,
      projectId,
      userId,
      role,
      sentAt: new Date().toISOString(),
    };
    setInvitations(prev => [newInvite, ...prev]);

    const newNotif = {
      id: `notif-${Date.now()}`,
      title: 'Team Invitation Sent',
      message: `You invited ${target.name} to join '${proj.title}' as ${role}.`,
      timestamp: 'Just now',
      read: false,
      type: 'invite',
    };
    setNotifications(prev => [newNotif, ...prev]);
    logActivity(projectId, `${currentUser?.name || 'Owner'} invited ${target.name} as ${role}.`, 'team');
    addToast(`Invitation sent to ${target.name}!`, 'success');

    return { success: true };
  };

  const joinProjectRequest = (projectId) => {
    const userToJoin = currentUser || users[0] || initialUsers[0];
    if (!currentUser) {
      setCurrentUser(userToJoin);
    }

    const proj = projects.find(p => p.id === projectId);
    if (!proj) return { success: false, message: "Project not found" };

    // Check if already member
    const alreadyMember = proj.members && proj.members.some(m => m.id === userToJoin.id);
    if (alreadyMember) return { success: true, alreadyMember: true };

    if (proj.members && proj.members.length >= Number(proj.teamSize || 4)) {
      return { success: false, message: 'This project team is already at full capacity.' };
    }

    const newMember = {
      id: userToJoin.id,
      name: userToJoin.name,
      role: "Collaborator",
      avatar: userToJoin.avatar
    };

    const updatedProjects = projects.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          members: [...(p.members || []), newMember]
        };
      }
      return p;
    });

    setProjects(updatedProjects);

    // Update user joined projects list
    const updatedUser = {
      ...userToJoin,
      projectsJoined: Array.from(new Set([...(userToJoin.projectsJoined || []), projectId]))
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === userToJoin.id ? updatedUser : u));

    // Create notification
    const newNotif = {
      id: "notif-" + Date.now(),
      title: "Joined Project",
      message: `You successfully joined '${proj.title}'!`,
      timestamp: "Just now",
      read: false,
      type: "project"
    };
    setNotifications(prev => [newNotif, ...prev]);
    logActivity(projectId, `${userToJoin.name} joined the project team.`, 'team');
    addToast(`Joined "${proj.title}"!`, 'success');

    return { success: true };
  };

  // Task Actions
  const addTask = (projectId, title, priority = "Medium", assignee = (currentUser ? currentUser.name : "Unassigned")) => {
    const newTask = {
      id: "task-" + Date.now(),
      projectId,
      title,
      status: "pending",
      priority,
      assignee
    };
    setTasks(prev => [...prev, newTask]);
    logActivity(projectId, `${currentUser?.name || 'Team'} added task "${title}" (${priority} priority).`, 'task');
    addToast(`Task "${title}" added.`, 'success');
  };

  const updateTask = useCallback((taskId, updatedFields) => {
    const targetTask = tasks.find(t => t.id === taskId);
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, ...updatedFields } : t)));
    if (targetTask) {
      logActivity(
        targetTask.projectId,
        `${currentUser?.name || 'Team'} updated task "${updatedFields.title || targetTask.title}".`,
        'task'
      );
      addToast('Task updated.', 'success');
    }
  }, [tasks, currentUser, addToast]);

  const toggleTaskStatus = (taskId) => {
    const targetTask = tasks.find(t => t.id === taskId);
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextStatus = t.status === "completed" ? "pending" : "completed";
        return { ...t, status: nextStatus };
      }
      return t;
    }));
    if (targetTask) {
      const nextStatus = targetTask.status === 'completed' ? 'pending' : 'completed';
      logActivity(
        targetTask.projectId,
        `${currentUser?.name || 'Team'} marked "${targetTask.title}" as ${nextStatus}.`,
        'task'
      );
      addToast(
        nextStatus === 'completed' ? `Task "${targetTask.title}" completed!` : `Task reopened.`,
        nextStatus === 'completed' ? 'success' : 'info'
      );
    }
  };

  const deleteTask = (taskId) => {
    const targetTask = tasks.find(t => t.id === taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (targetTask) {
      logActivity(
        targetTask.projectId,
        `${currentUser?.name || 'Team'} deleted task "${targetTask.title}".`,
        'task'
      );
      addToast('Task deleted.', 'info');
    }
  };

  const updatePreferences = (newPrefs) => {
    setPreferences(prev => ({ ...prev, ...newPrefs }));
    addToast('Preferences saved!', 'success');
  };

  // Notification Actions
  const markNotificationRead = (notifId) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Viva Reset Tool
  const resetDemoData = () => {
    localStorage.removeItem('bt_user');
    localStorage.removeItem('bt_users');
    localStorage.removeItem('bt_projects');
    localStorage.removeItem('bt_tasks');
    localStorage.removeItem('bt_notifications');
    localStorage.removeItem('bt_activities');
    localStorage.removeItem('bt_invitations');
    localStorage.removeItem('bt_preferences');
    setCurrentUser(initialUsers[0]);
    setUsers(initialUsers);
    setProjects(initialProjects);
    setTasks(initialTasks);
    setNotifications(initialNotifications);
    setActivities([]);
    setInvitations([]);
    setPreferences({ emailNotifs: true, taskReminders: true });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        projects,
        tasks,
        notifications,
        activities,
        invitations,
        preferences,
        loginUser,
        signupUser,
        loginWithProvider,
        resetPassword,
        logoutUser,
        updateProfile,
        addProject,
        updateProject,
        deleteProject,
        leaveProject,
        inviteTeammate,
        joinProjectRequest,
        addTask,
        updateTask,
        toggleTaskStatus,
        deleteTask,
        markNotificationRead,
        markAllNotificationsRead,
        updatePreferences,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
