import React, { useContext, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Target, UserPlus, CheckCircle, FolderKanban, Bookmark, Edit3, Trash2, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleBookmark, selectSavedProjectIds } from '../../store/slices/bookmarksSlice';
import { AppContext } from '../../context/AppContext';
import { Button } from '../../components/Button/Button';
import { Input } from '../../components/Input/Input';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';
import { Modal } from '../../components/Modal/Modal';
import './ProjectDetails.css';

export const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const savedProjectIds = useSelector(selectSavedProjectIds);
  const isBookmarked = savedProjectIds.includes(id);

  const { projects, currentUser, joinProjectRequest, updateProject, deleteProject, leaveProject } = useContext(AppContext);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    status: 'Open',
    difficulty: 'Intermediate',
    teamSize: 4,
    goal: ''
  });

  const project = projects.find(p => p.id === id);

  if (!project) {
    return (
      <div className="container project-details-page">
        <div className="empty-state card">
          <h2>Project Not Found</h2>
          <p>The project with ID "{id}" could not be found.</p>
          <Link to="/explore">
            <Button variant="copper">Back to Explore</Button>
          </Link>
        </div>
      </div>
    );
  }

  const {
    title,
    description,
    category,
    technologies = [],
    difficulty,
    teamSize,
    members = [],
    requiredSkills = [],
    status,
    progress = 0,
    ownerName,
    ownerId,
    createdAt,
    goal,
    additionalInfo
  } = project;

  const isMember = currentUser && members.some(m => m.id === currentUser.id);
  const isOwner = currentUser && ownerId === currentUser.id;
  const isFull = members.length >= Number(teamSize || 4);
  const statusClass = status === 'Open' ? 'badge-open' : status === 'In Progress' ? 'badge-in-progress' : 'badge-completed';

  const handleJoinRequest = () => {
    setJoinError('');
    const res = joinProjectRequest(project.id);
    if (res?.success) {
      setShowJoinModal(true);
    } else {
      setJoinError(res?.message || 'Unable to join this project.');
    }
  };

  const handleOpenEdit = () => {
    setEditForm({
      title: title || '',
      description: description || '',
      status: status || 'Open',
      difficulty: difficulty || 'Intermediate',
      teamSize: teamSize || 4,
      goal: goal || ''
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.description.trim()) return;
    updateProject(project.id, {
      title: editForm.title.trim(),
      description: editForm.description.trim(),
      status: editForm.status,
      difficulty: editForm.difficulty,
      teamSize: Number(editForm.teamSize) || 4,
      goal: editForm.goal.trim()
    });
    setShowEditModal(false);
  };

  const handleConfirmDelete = () => {
    deleteProject(project.id);
    setShowDeleteModal(false);
    navigate('/my-projects', { replace: true });
  };

  const handleLeaveProject = () => {
    leaveProject(project.id);
  };

  return (
    <div className="container project-details-page">
      {/* Back Button */}
      <div className="details-nav-back">
        <Link to="/explore">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>
            Back to Explore
          </Button>
        </Link>
      </div>

      <div className="details-header-card card">
        <div className="details-header-main">
          <div className="details-badges">
            <span className="badge badge-evergreen">{category}</span>
            <span className="badge badge-copper">{difficulty}</span>
            <span className={`badge ${statusClass}`}>{status}</span>
          </div>

          <h1 className="details-title">{title}</h1>
          <p className="details-owner-info">
            Created by <strong>{ownerName}</strong> • Posted on {createdAt || 'Sep 2026'}
          </p>
        </div>

        <div className="details-header-actions">
          <Button
            variant={isBookmarked ? "primary" : "outline"}
            size="lg"
            icon={Bookmark}
            onClick={() => dispatch(toggleBookmark(project.id))}
          >
            {isBookmarked ? "Saved" : "Save Project"}
          </Button>

          {isMember ? (
            <>
              <Link to={`/projects/${project.id}`}>
                <Button variant="copper" size="lg" icon={FolderKanban}>
                  Open Workspace
                </Button>
              </Link>
              {isOwner ? (
                <>
                  <Button variant="outline" size="lg" icon={Edit3} onClick={handleOpenEdit}>
                    Edit
                  </Button>
                  <Button variant="danger" size="lg" icon={Trash2} onClick={() => setShowDeleteModal(true)}>
                    Delete
                  </Button>
                </>
              ) : (
                <Button variant="outline" size="lg" icon={LogOut} onClick={handleLeaveProject}>
                  Leave Team
                </Button>
              )}
            </>
          ) : (
            <Button
              variant="copper"
              size="lg"
              icon={UserPlus}
              onClick={handleJoinRequest}
              disabled={isFull}
            >
              {isFull ? 'Team Full' : 'Request to Join Team'}
            </Button>
          )}
        </div>
      </div>

      {joinError && <div className="alert alert-error">{joinError}</div>}

      <div className="details-grid grid-3">
        {/* Main Details (Left 2 cols) */}
        <div className="details-main-content">
          <div className="details-section card">
            <h3>Project Overview</h3>
            <p className="details-text">{description}</p>
          </div>

          {goal && (
            <div className="details-section card">
              <h3>
                <Target size={18} className="icon-copper" /> Project Goal
              </h3>
              <p className="details-text">{goal}</p>
            </div>
          )}

          <div className="details-section card">
            <h3>Technologies & Required Skills</h3>
            <div className="skills-group">
              <span className="group-label">Technologies Used:</span>
              <div className="tags-flex">
                {technologies.map((tech, i) => (
                  <span key={i} className="badge badge-tech">{tech}</span>
                ))}
              </div>
            </div>

            <div className="skills-group">
              <span className="group-label">Roles & Skills Needed:</span>
              <div className="tags-flex">
                {requiredSkills.map((skill, i) => (
                  <span key={i} className="badge badge-copper">{skill}</span>
                ))}
              </div>
            </div>
          </div>

          {additionalInfo && (
            <div className="details-section card">
              <h3>Additional Information</h3>
              <p className="details-text">{additionalInfo}</p>
            </div>
          )}
        </div>

        {/* Sidebar Info (Right 1 col) */}
        <div className="details-sidebar">
          {/* Progress Card */}
          <div className="card side-card">
            <h4>Project Progress</h4>
            <ProgressBar progress={progress} size="lg" />
            <span className="side-progress-caption">
              Completion percentage calculated dynamically from completed team tasks.
            </span>
          </div>

          {/* Team Members Card */}
          <div className="card side-card">
            <div className="side-card-header">
              <h4>Team Roster</h4>
              <span className="badge badge-evergreen">{members.length} / {teamSize}</span>
            </div>

            <div className="members-list">
              {members.map((m, i) => (
                <Link key={i} to={`/profile/${m.id}`} className="member-row member-row-link">
                  <img
                    src={m.avatar || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80"}
                    alt={m.name}
                    className="member-row-avatar"
                    referrerPolicy="no-referrer"
                  />
                  <div className="member-row-info">
                    <span className="member-name">{m.name}</span>
                    <span className="member-role">{m.role}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Join Request Confirmation Modal */}
      <Modal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        title="Join Request Sent!"
      >
        <div className="modal-join-confirm">
          <CheckCircle size={44} className="icon-success" />
          <p>
            You have successfully requested to join <strong>{title}</strong>! You are now added to the project roster and can access the project workspace.
          </p>
          <div className="modal-actions">
            <Button variant="copper" onClick={() => navigate(`/projects/${project.id}`)}>
              Go to Workspace
            </Button>
            <Button variant="outline" onClick={() => setShowJoinModal(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Project Modal (Owner) */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Project Details"
      >
        <form onSubmit={handleSaveEdit} className="edit-project-modal-form">
          <Input
            label="Project Title"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            required
          />
          <Input
            label="Description"
            type="textarea"
            rows={3}
            value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            required
          />
          <div className="grid-2">
            <Input
              label="Status"
              type="select"
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              options={['Open', 'In Progress', 'Completed']}
            />
            <Input
              label="Difficulty"
              type="select"
              value={editForm.difficulty}
              onChange={(e) => setEditForm({ ...editForm, difficulty: e.target.value })}
              options={['Beginner', 'Intermediate', 'Advanced']}
            />
          </div>
          <Input
            label="Target Team Size"
            type="select"
            value={editForm.teamSize}
            onChange={(e) => setEditForm({ ...editForm, teamSize: e.target.value })}
            options={[2, 3, 4, 5, 6]}
          />
          <Input
            label="Project Goal"
            value={editForm.goal}
            onChange={(e) => setEditForm({ ...editForm, goal: e.target.value })}
          />
          <div className="modal-actions">
            <Button type="submit" variant="copper">Save Changes</Button>
            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Project Confirmation Modal (Owner) */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Project?"
      >
        <div className="modal-join-confirm">
          <p>
            Are you sure you want to delete <strong>{title}</strong>? All associated workspace tasks and activity history will be permanently removed.
          </p>
          <div className="modal-actions">
            <Button variant="danger" icon={Trash2} onClick={handleConfirmDelete}>
              Confirm Delete
            </Button>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
