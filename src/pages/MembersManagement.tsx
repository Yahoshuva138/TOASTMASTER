import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Mail, 
  Clock, 
  AlertTriangle, 
  Check, 
  X, 
  UserCheck,
  Trash2,
  RefreshCw,
  Sparkles,
  Phone,
  Github,
  Globe,
  ExternalLink
} from 'lucide-react';
import { Profile, UserSystemRole, Department, Task } from '../types/database.types';

interface MembersManagementProps {
  members: Profile[];
  departments: Department[];
  tasks: Task[];
  currentUser: Profile;
  initialTab?: 'roster' | 'requests';
  onRefreshCloud?: () => Promise<void>;
  onUpdateMemberRole: (memberId: string, newRole: UserSystemRole, newClubRole: string) => void;
  onUpdateMemberDepartment: (memberId: string, departmentId: string) => void;
  onToggleMemberActive: (memberId: string) => void;
  onAuthorizeNewEmail: (email: string, fullName: string, role: UserSystemRole, clubRole: string, departmentId: string) => void;
  onApprovePendingMember: (memberId: string, role: UserSystemRole, clubRole: string, departmentId: string) => void;
  onRejectPendingMember: (memberId: string) => void;
  onDeleteMember?: (memberId: string) => void;
}

export const MembersManagement: React.FC<MembersManagementProps> = ({
  members,
  departments,
  tasks,
  currentUser,
  initialTab = 'roster',
  onRefreshCloud,
  onUpdateMemberRole,
  onUpdateMemberDepartment,
  onToggleMemberActive,
  onAuthorizeNewEmail,
  onApprovePendingMember,
  onRejectPendingMember,
  onDeleteMember
}) => {
  const [activeTab, setActiveTab] = useState<'roster' | 'requests'>(initialTab);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<Profile | null>(null);
  
  // New Member Form State
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<UserSystemRole>('member');
  const [newDeptId, setNewDeptId] = useState(departments[0]?.id || 'dept-edu');
  const [error, setError] = useState('');

  // Per-pending request state for inline role assignment
  const [pendingRoleAssignments, setPendingRoleAssignments] = useState<Record<string, { role: UserSystemRole; deptId: string }>>({});

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const isSuperAdmin = currentUser.systemRole === 'super_admin';

  // Filter pending vs active members
  const pendingMembers = members.filter(m => m.accessStatus === 'pending');
  const activeMembers = members.filter(m => m.accessStatus !== 'pending');

  const filteredMembers = activeMembers.filter(m =>
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.clubRole.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getClubTitleForRole = (role: UserSystemRole): string => {
    switch (role) {
      case 'super_admin': return 'Super Admin';
      case 'president': return 'Club President';
      case 'vpe': return 'Vice President Education';
      case 'vpm': return 'Vice President Membership';
      case 'vppr': return 'Vice President Public Relations';
      case 'secretary': return 'Secretary';
      case 'treasurer': return 'Treasurer';
      case 'saa': return 'Sergeant at Arms';
      default: return 'Club Member';
    }
  };

  const handleManualRefresh = async () => {
    if (!onRefreshCloud) return;
    setIsRefreshing(true);
    try {
      await onRefreshCloud();
    } catch (e) {
      console.warn('Manual refresh failed:', e);
    } finally {
      setTimeout(() => setIsRefreshing(false), 600);
    }
  };

  const handleAuthorizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newEmail.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }

    const clubTitle = getClubTitleForRole(newRole);
    onAuthorizeNewEmail(
      newEmail.trim().toLowerCase(),
      newName.trim() || newEmail.split('@')[0].toUpperCase(),
      newRole,
      clubTitle,
      newDeptId
    );

    setNewEmail('');
    setNewName('');
    setIsAddModalOpen(false);
    setError('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-slate-50 p-1.5 border border-slate-200 shadow-sm flex items-center justify-center flex-shrink-0">
            <img 
              src="/toastmasters-logo.svg" 
              alt="Toastmasters" 
              className="w-full h-full object-contain" 
            />
          </div>
          <div>
            <div className="flex items-center space-x-2 text-[#004165] mb-0.5">
              <span className="text-xs font-bold uppercase tracking-wider font-brand">Executive Administration</span>
              <span className="text-[10px] bg-[#772432] text-[#F2DF74] px-2 py-0.5 rounded-full font-bold">
                Access & Governance
              </span>
            </div>
            <h1 className="text-xl font-bold font-brand text-slate-900">
              Members & Access Request Management
            </h1>
            <p className="text-xs text-slate-500">
              Review applicant access requests, authorize club members, and manage leadership roles right inside the Admin UI.
            </p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          {onRefreshCloud && (
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs font-bold rounded-lg transition flex items-center space-x-1.5 shadow-sm border border-slate-200"
              title="Fetch latest registrations and access requests directly from Cloud Supabase"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-600 ${isRefreshing ? 'animate-spin text-[#004165]' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Cloud Requests'}</span>
            </button>
          )}

          {isSuperAdmin && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-[#772432] hover:bg-[#932C3E] active:scale-95 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center space-x-1.5 flex-shrink-0 border border-[#5A1A25]"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#F2DF74]" />
              <span>+ Authorize Email</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs: Roster vs Pending Access Requests */}
      <div className="flex items-center border-b border-slate-200 space-x-2 bg-white px-4 py-2 rounded-xl shadow-xs">
        <button
          onClick={() => setActiveTab('roster')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-brand transition ${
            activeTab === 'roster'
              ? 'bg-[#004165] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#004165] hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Club Members Roster</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
            activeTab === 'roster' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {activeMembers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold font-brand transition relative ${
            activeTab === 'requests'
              ? 'bg-[#004165] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#004165] hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Pending Access Requests</span>
          {pendingMembers.length > 0 ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 animate-pulse">
              {pendingMembers.length} Pending
            </span>
          ) : (
            <span className={`px-2 py-0.5 rounded-full text-[10px] ${
              activeTab === 'requests' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              0
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: PENDING ACCESS REQUESTS */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-brand font-bold text-sm text-amber-950">
                  Applicant Access Requests & Approval Queue
                </h3>
                <p className="text-xs text-amber-800">
                  When applicants sign up on the site or authenticate with Google, their requests land here. Assign their role and department to grant full access directly.
                </p>
              </div>
            </div>

            {onRefreshCloud && (
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-950 text-xs font-bold rounded-lg border border-amber-300 transition shadow-xs flex items-center space-x-1.5 flex-shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-700' : ''}`} />
                <span>{isRefreshing ? 'Checking...' : 'Refresh From Cloud'}</span>
              </button>
            )}
          </div>

          {pendingMembers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-brand font-bold text-base text-slate-900">
                All Caught Up! No Pending Access Requests
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                All member registration requests have been reviewed and approved. When a new user creates an account or signs in with Google, their request will appear here in real time.
              </p>
              {onRefreshCloud && (
                <div className="pt-2">
                  <button
                    onClick={handleManualRefresh}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition inline-flex items-center space-x-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    <span>Check Cloud Database Again</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {pendingMembers.map(pending => {
                const assigned = pendingRoleAssignments[pending.id] || {
                  role: (pending.systemRole && pending.systemRole !== 'member' ? pending.systemRole : 'member') as UserSystemRole,
                  deptId: pending.departmentId || departments[0]?.id || 'dept-edu'
                };

                return (
                  <div 
                    key={pending.id} 
                    className="bg-white p-5 rounded-2xl border-2 border-amber-300 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 animate-in fade-in"
                  >
                    <div className="flex items-start space-x-3.5">
                      <img 
                        src={pending.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'} 
                        alt={pending.fullName}
                        className="w-11 h-11 rounded-full object-cover border-2 border-amber-400 shadow-xs flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-brand font-bold text-sm text-slate-900 block">
                            {pending.fullName}
                          </span>
                          <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                            Requested Role: {pending.clubRole || 'Club Member'}
                          </span>
                        </div>
                        <span className="text-xs text-slate-600 font-mono flex items-center space-x-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{pending.email}</span>
                        </span>
                        
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                          {pending.phone && (
                            <span className="flex items-center space-x-1">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{pending.phone}</span>
                            </span>
                          )}
                          {pending.githubUrl && (
                            <a 
                              href={pending.githubUrl.startsWith('http') ? pending.githubUrl : `https://${pending.githubUrl}`}
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-[#004165] hover:underline flex items-center space-x-1 font-semibold"
                            >
                              <Github className="w-3 h-3 text-slate-700" />
                              <span>GitHub / Showcase</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                          <span className="text-[10px] text-slate-400">
                            Requested: {new Date(pending.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Inline Role & Department Assignment Controls */}
                    <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Assign Role</label>
                        <select
                          value={assigned.role}
                          onChange={(e) => {
                            const r = e.target.value as UserSystemRole;
                            setPendingRoleAssignments(prev => ({
                              ...prev,
                              [pending.id]: { ...assigned, role: r }
                            }));
                          }}
                          className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg font-semibold bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004165]"
                        >
                          <option value="member">Club Member</option>
                          <option value="president">Club President</option>
                          <option value="vpe">VP Education</option>
                          <option value="vpm">VP Membership</option>
                          <option value="vppr">VP Public Relations</option>
                          <option value="secretary">Secretary</option>
                          <option value="treasurer">Treasurer</option>
                          <option value="saa">Sergeant at Arms</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Assign Department</label>
                        <select
                          value={assigned.deptId}
                          onChange={(e) => {
                            setPendingRoleAssignments(prev => ({
                              ...prev,
                              [pending.id]: { ...assigned, deptId: e.target.value }
                            }));
                          }}
                          className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004165]"
                        >
                          {departments.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Grant Access Button */}
                      <button
                        onClick={() => {
                          const clubTitle = getClubTitleForRole(assigned.role);
                          onApprovePendingMember(pending.id, assigned.role, clubTitle, assigned.deptId);
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-sm mt-auto"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Grant Access & Activate</span>
                      </button>

                      {/* Reject Button */}
                      <button
                        onClick={() => onRejectPendingMember(pending.id)}
                        className="px-3 py-2 bg-red-100 hover:bg-red-200 active:scale-95 text-red-700 rounded-xl text-xs font-bold transition flex items-center space-x-1 mt-auto"
                        title="Decline access request"
                      >
                        <X className="w-4 h-4" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE CLUB MEMBERS ROSTER */}
      {activeTab === 'roster' && (
        <div className="space-y-4">
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search active members by name, email, or role..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#004165] focus:outline-none bg-slate-50 focus:bg-white"
              />
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Showing <strong className="text-slate-800">{filteredMembers.length}</strong> active club members
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#004165] text-white uppercase text-[11px] font-bold">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Club & System Role</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Access Status</th>
                    <th className="px-4 py-3 text-center">Assigned Tasks</th>
                    <th className="px-4 py-3 text-center">Completed</th>
                    {isSuperAdmin && <th className="px-4 py-3 text-right">Admin Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map(m => {
                    const memberTasks = tasks.filter(t => t.assignedMemberId === m.id);
                    const memberCompleted = memberTasks.filter(t => t.status === 'approved');

                    return (
                      <tr key={m.id} className="hover:bg-slate-50 transition">
                        
                        {/* Member Name & Email */}
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={m.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'} 
                              alt={m.fullName}
                              className="w-8 h-8 rounded-full object-cover border border-[#F2DF74]"
                            />
                            <div>
                              <span className="font-bold text-slate-900 block">{m.fullName}</span>
                              <span className="text-slate-400 text-[11px] flex items-center space-x-1">
                                <Mail className="w-3 h-3" />
                                <span>{m.email}</span>
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Role (Editable by Super Admin) */}
                        <td className="px-4 py-3">
                          {isSuperAdmin && m.id !== currentUser.id ? (
                            <select
                              value={m.systemRole}
                              onChange={(e) => {
                                const newSysRole = e.target.value as UserSystemRole;
                                const clubTitle = getClubTitleForRole(newSysRole);
                                onUpdateMemberRole(m.id, newSysRole, clubTitle);
                              }}
                              className="px-2 py-1 text-xs border border-slate-300 rounded font-semibold focus:outline-none focus:ring-1 focus:ring-[#004165]"
                            >
                              <option value="member">Club Member</option>
                              <option value="president">Club President</option>
                              <option value="vpe">VP Education</option>
                              <option value="vpm">VP Membership</option>
                              <option value="vppr">VP Public Relations</option>
                              <option value="secretary">Secretary</option>
                              <option value="treasurer">Treasurer</option>
                              <option value="saa">Sergeant at Arms</option>
                              <option value="super_admin">Super Admin</option>
                            </select>
                          ) : (
                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              m.systemRole === 'super_admin' ? 'bg-[#772432] text-[#F2DF74]' :
                              m.systemRole === 'president' ? 'bg-amber-100 text-amber-900' :
                              'bg-slate-100 text-slate-800'
                            }`}>
                              {m.clubRole}
                            </span>
                          )}
                        </td>

                        {/* Department (Editable by Super Admin) */}
                        <td className="px-4 py-3">
                          {isSuperAdmin && m.id !== currentUser.id ? (
                            <select
                              value={m.departmentId || ''}
                              onChange={(e) => onUpdateMemberDepartment(m.id, e.target.value)}
                              className="px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none"
                            >
                              {departments.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-slate-600">{m.departmentName || 'General Membership'}</span>
                          )}
                        </td>

                        {/* Access Status */}
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                            m.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {m.isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            <span>{m.isActive ? 'Access Granted' : 'Access Revoked'}</span>
                          </span>
                        </td>

                        {/* Task Counts */}
                        <td className="px-4 py-3 text-center font-bold text-slate-700">{memberTasks.length}</td>
                        <td className="px-4 py-3 text-center font-bold text-emerald-700">{memberCompleted.length}</td>

                        {/* Admin Actions */}
                        {isSuperAdmin && (
                          <td className="px-4 py-3 text-right">
                            {m.id !== currentUser.id && (
                              <div className="flex items-center justify-end space-x-1.5">
                                <button
                                  onClick={() => onToggleMemberActive(m.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border ${
                                    m.isActive 
                                      ? 'bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200' 
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
                                  }`}
                                  title={m.isActive ? 'Revoke login access' : 'Grant login access'}
                                >
                                  {m.isActive ? 'Revoke Access' : 'Grant Access'}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setMemberToDelete(m)}
                                  className="p-1 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                                  title={`Permanently delete ${m.fullName} from club roster`}
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </button>
                              </div>
                            )}
                          </td>
                        )}

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: AUTHORIZE NEW EMAIL & ASSIGN ROLE */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
            
            <div className="px-6 py-4 bg-[#772432] text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-[#F2DF74]" />
                <h3 className="font-bold text-base font-brand">Authorize New Email & Assign Role</h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-300 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAuthorizeSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-center space-x-2 border border-red-200">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Email Address to Authorize *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. member@gmail.com or @scaler.com"
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#004165] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Member Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#004165] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Assign Leadership Role *
                </label>
                <select
                  value={newRole}
                  onChange={e => setNewRole(e.target.value as UserSystemRole)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-semibold focus:ring-2 focus:ring-[#004165] focus:outline-none"
                >
                  <option value="member">Club Member</option>
                  <option value="president">Club President</option>
                  <option value="vpe">Vice President Education</option>
                  <option value="vpm">Vice President Membership</option>
                  <option value="vppr">Vice President Public Relations</option>
                  <option value="secretary">Secretary</option>
                  <option value="treasurer">Treasurer</option>
                  <option value="saa">Sergeant at Arms</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Assign Committee Department
                </label>
                <select
                  value={newDeptId}
                  onChange={e => setNewDeptId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#004165] focus:outline-none"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#772432] hover:bg-[#932C3E] text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  Grant Access & Assign Role
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: PERMANENTLY DELETE MEMBER */}
      {memberToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-slate-200 animate-in zoom-in-95 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-brand font-bold text-slate-900 text-base">Permanently Delete Member?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to remove <strong className="text-slate-900">{memberToDelete.fullName}</strong> (<span className="font-mono text-slate-700">{memberToDelete.email}</span>) from SpeakUp Scaler Club?
              </p>
              <p className="text-[11px] text-red-600 font-semibold pt-1">
                This will delete their account, role assignment, and club records.
              </p>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteMember) {
                    onDeleteMember(memberToDelete.id);
                  }
                  setMemberToDelete(null);
                }}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow transition"
              >
                Delete Member
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};