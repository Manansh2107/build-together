import React, { useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { UserCard } from '../../components/UserCard/UserCard';
import { Modal } from '../../components/Modal/Modal';
import { Button } from '../../components/Button/Button';
import { Pagination } from '../../components/Pagination/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { Users, Send, CheckCircle2 } from 'lucide-react';
import './FindTeammates.css';

const PAGE_SIZE = 6;

export const FindTeammates = () => {
  const { users, projects, invitations, inviteTeammate, currentUser } = useContext(AppContext);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedRole, setSelectedRole] = useState('Frontend Contributor');
  const [inviteError, setInviteError] = useState('');
  const [inviteSent, setInviteSent] = useState(false);

  // My created projects where I can invite teammates
  const myCreatedProjects = useMemo(
    () => projects.filter((p) => p.ownerId === currentUser?.id),
    [projects, currentUser?.id]
  );

  // Filter and sort students (exclude current user)
  const filteredUsers = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const list = users.filter((user) => {
      if (user.id === currentUser?.id) return false;

      const matchesSearch =
        query === '' ||
        user.name.toLowerCase().includes(query) ||
        user.course.toLowerCase().includes(query) ||
        (user.skills || []).some((s) => s.toLowerCase().includes(query));

      const matchesExp = experienceFilter === 'All' || user.experienceLevel === experienceFilter;

      return matchesSearch && matchesExp;
    });

    const sorted = [...list];
    if (sortBy === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortBy === 'skills-desc') {
      sorted.sort((a, b) => (b.skills?.length || 0) - (a.skills?.length || 0));
    } else {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [users, currentUser?.id, debouncedSearch, experienceFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, experienceFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, currentPage]);

  const handleOpenInviteModal = useCallback(
    (user) => {
      setSelectedStudent(user);
      if (myCreatedProjects.length > 0) {
        setSelectedProjectId(myCreatedProjects[0].id);
      }
      setSelectedRole('Frontend Contributor');
      setInviteError('');
      setInviteSent(false);
    },
    [myCreatedProjects]
  );

  const handleSendInvite = (e) => {
    e.preventDefault();
    setInviteError('');
    const res = inviteTeammate(selectedProjectId, selectedStudent.id, selectedRole);
    if (res?.success) {
      setInviteSent(true);
    } else {
      setInviteError(res?.message || 'Unable to send invitation.');
    }
  };

  return (
    <div className="container find-teammates-page">
      <div className="page-header">
        <span className="section-subtitle">PEER DISCOVERY</span>
        <h1 className="page-title">Find Suitable Teammates</h1>
        <p className="page-subtitle">
          Search for fellow university students with skills in React, Python, UI Design, and backend development.
        </p>
      </div>

      {/* Search & Experience Filter */}
      <div className="teammates-controls">
        <div className="search-flex">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search students by name, course, or skill (e.g. React, Figma, Python)..."
          />
        </div>

        <div className="exp-filter">
          <label htmlFor="teammate-exp" className="filter-label">Experience:</label>
          <select
            id="teammate-exp"
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <label htmlFor="teammate-sort" className="filter-label">Sort:</label>
          <select
            id="teammate-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
            <option value="skills-desc">Most Skills</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="results-count-bar">
        <span>Found <strong>{filteredUsers.length}</strong> available student collaborators</span>
      </div>

      {myCreatedProjects.length === 0 && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          Want to invite classmates to collaborate? Create your first project to unlock direct team invitations.
        </div>
      )}

      {/* Student Cards Grid */}
      {paginatedUsers.length > 0 ? (
        <>
          <div className="grid-3">
            {paginatedUsers.map(student => (
              <UserCard
                key={student.id}
                user={student}
                onInvite={myCreatedProjects.length > 0 ? handleOpenInviteModal : null}
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredUsers.length}
            pageSize={PAGE_SIZE}
          />
        </>
      ) : (
        <div className="empty-state card">
          <Users size={48} className="empty-state-icon" />
          <h3 className="empty-state-title">No students found</h3>
          <p className="empty-state-desc">Try clearing your search term or selecting a different experience level.</p>
          <button type="button" onClick={() => { setSearchTerm(''); setExperienceFilter('All'); }} className="btn btn-copper btn-md">
            Reset Filters
          </button>
        </div>
      )}

      {/* Invite Modal */}
      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={inviteSent ? "Invitation Sent!" : `Invite ${selectedStudent?.name}`}
      >
        {!inviteSent ? (
          <form onSubmit={handleSendInvite} className="invite-modal-form">
            {inviteError && <div className="alert alert-error">{inviteError}</div>}
            <p className="invite-desc">
              Select a project and team role to invite <strong>{selectedStudent?.name}</strong>.
            </p>

            <div className="input-group">
              <label className="input-label">Select Project</label>
              <select
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  setInviteError('');
                }}
                className="input-element input-select"
                required
              >
                {myCreatedProjects.map(p => {
                  const alreadyInTeam = (p.members || []).some(m => m.id === selectedStudent?.id);
                  const alreadyInvited = (invitations || []).some(
                    inv => inv.projectId === p.id && inv.userId === selectedStudent?.id
                  );
                  return (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.category}){alreadyInTeam ? ' — Already in Team' : alreadyInvited ? ' — Invited' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Proposed Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="input-element input-select"
              >
                <option value="Frontend Contributor">Frontend Contributor</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="UI/UX Designer">UI/UX Designer</option>
                <option value="QA & Documentation">QA &amp; Documentation</option>
                <option value="Collaborator">Collaborator</option>
              </select>
            </div>

            <div className="modal-actions">
              <Button type="submit" variant="copper" icon={Send}>
                Send Invitation
              </Button>
              <Button type="button" variant="outline" onClick={() => setSelectedStudent(null)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="modal-join-confirm">
            <CheckCircle2 size={44} className="icon-success" />
            <p>
              An invitation as <strong>{selectedRole}</strong> to join <strong>{myCreatedProjects.find(p => p.id === selectedProjectId)?.title}</strong> has been sent to {selectedStudent?.name}!
            </p>
            <Button variant="copper" onClick={() => setSelectedStudent(null)}>
              Done
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
