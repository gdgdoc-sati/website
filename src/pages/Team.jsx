import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaLinkedin,
  FaGithub,
  FaInstagram,
  FaCode,
  FaCamera,
  FaCalendarAlt,
  FaBullhorn,
  FaTimes,
  FaGraduationCap,
  FaLayerGroup,
  FaExternalLinkAlt,
  FaEdit,
  FaTrash,
  FaArrowLeft,
  FaArrowRight,
  FaPlus,
  FaSave,
  FaSpinner
} from 'react-icons/fa';
import { leads as initialLeads, teams as initialTeams } from '../data/teamData';
import { useAuth } from '../context/AuthContext';
import usePageSEO from '../hooks/usePageSEO';
import ProfileAvatar from '../components/team/ProfileAvatar';
import { api } from '../services/api';
import TagInput from '../components/common/TagInput';

// --- Helper to group database team members into leads & teams ---
const groupMembersByDomain = (membersList) => {
  const leads = [];
  const teams = {
    technical: { title: 'Technical Team', color: '#EA4335', members: [] },
    media: { title: 'Media Team', color: '#4285F4', members: [] },
    events: { title: 'Events Team', color: '#34A853', members: [] },
    management: { title: 'Management Team', color: '#FBBC04', members: [] },
  };

  if (!Array.isArray(membersList)) return { leads, teams };

  membersList.forEach((m) => {
    const formatted = {
      ...m,
      id: m._id || m.id,
      _id: m._id || m.id,
      class: m.subRole || m.class || '',
      subRole: m.subRole || m.class || '',
      tags: Array.isArray(m.skills) && m.skills.length > 0 ? m.skills : Array.isArray(m.tags) ? m.tags : [],
      skills: Array.isArray(m.skills) && m.skills.length > 0 ? m.skills : Array.isArray(m.tags) ? m.tags : [],
      socials: m.socials || {},
    };

    const cat = String(m.category || '').toLowerCase();

    if (cat === 'lead') {
      leads.push({ ...formatted, team: 'Lead', domain: 'lead' });
    } else if (cat === 'social' || cat === 'media') {
      teams.media.members.push({ ...formatted, team: 'Media Team', domain: 'media' });
    } else if (cat === 'events') {
      teams.events.members.push({ ...formatted, team: 'Events Team', domain: 'events' });
    } else if (cat === 'management') {
      teams.management.members.push({ ...formatted, team: 'Management Team', domain: 'management' });
    } else {
      teams.technical.members.push({ ...formatted, team: 'Technical Team', domain: 'technical' });
    }
  });

  return { leads, teams };
};

// --- Profile Details Modal (Exact Original) ---
const ProfileModal = ({ member, onClose }) => {
  if (!member) return null;

  const themeColor = member.themeColor || '#4285F4'; // Default to Google Blue

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative"
      >
        {/* Header Banner */}
        <div
          className="h-28 md:h-28 w-full relative overflow-hidden"
          style={{ backgroundColor: themeColor }}
        >
          {/* Abstract decorative circles */}
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 rounded-full bg-white/10 blur-xl"></div>
          <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-32 h-32 rounded-full bg-black/5 blur-lg"></div>

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/90 hover:text-white bg-black/20 hover:bg-black/30 rounded-full transition-all backdrop-blur-md"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Profile Section */}
        <div className="px-8 pb-8 -mt-20">
          <div className="flex justify-between items-end mb-6">
            {/* Profile Image with Domain Avatar Frame */}
            <div className="relative">
              <ProfileAvatar
                member={member}
                domain={member.domain}
                team={member.team}
                color={themeColor}
                size="modal"
                className="shadow-xl rounded-full bg-white dark:bg-slate-900 p-0.5"
              />
            </div>

            {/* Quick Actions (Socials) */}
            <div className="flex gap-2 mb-0 pl-5">
              {member.socials?.linkedin && (
                <a
                  href={member.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:scale-110 transition-transform hover:bg-[#0077b5] hover:text-white"
                >
                  <FaLinkedin size={18} />
                </a>
              )}
              {member.socials?.instagram && (
                <a
                  href={member.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:scale-110 transition-transform hover:bg-pink-600 hover:text-white"
                >
                  <FaInstagram size={18} />
                </a>
              )}
              {member.socials?.github && (
                <a
                  href={member.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:scale-110 transition-transform hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-black"
                >
                  <FaGithub size={18} />
                </a>
              )}
            </div>
          </div>

          {/* content */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                {member.team || 'Core Team'}
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-1">
              {member.name}
            </h2>
            <p className="text-base font-medium" style={{ color: themeColor }}>
              {member.role}
            </p>
            {member.class && (
              <div className="flex items-center gap-2 mt-1 text-slate-500 dark:text-slate-400 text-sm">
                <FaGraduationCap size={14} style={{ color: themeColor }} />
                <span>{member.class}</span>
              </div>
            )}

            <div className="my-6 h-px w-full bg-slate-100 dark:bg-slate-800"></div>

            {/* Bio & Details */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <FaBullhorn size={10} /> Bio
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {member.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <FaLayerGroup size={10} /> Expertise
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {member.tags?.map((tag, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Edit/Add Member Modal for Admin ---
const MemberEditModal = ({ member, onClose, onSave, isNew = false, currentDomain = 'technical' }) => {
  const [formData, setFormData] = useState({
    name: member?.name || '',
    role: member?.role || '',
    domain: currentDomain || (member?.team === 'Lead' ? 'lead' : (member?.team?.toLowerCase() || 'technical')),
    class: member?.class || '',
    bio: member?.bio || '',
    image: member?.image || '',
    linkedin: member?.socials?.linkedin || '',
    github: member?.socials?.github || '',
    instagram: member?.socials?.instagram || '',
  });

  const [tags, setTags] = useState(() => {
    if (Array.isArray(member?.tags)) return member.tags;
    if (typeof member?.tags === 'string') {
      return member.tags.split(',').map((t) => t.trim()).filter(Boolean);
    }
    return [];
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const updated = {
      ...member,
      name: formData.name,
      role: formData.role,
      class: formData.class,
      bio: formData.bio,
      image: formData.image,
      socials: {
        linkedin: formData.linkedin || null,
        github: formData.github || null,
        instagram: formData.instagram || null,
      },
      tags,
    };
    onSave(updated, formData.domain);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FaEdit className="text-google-blue" />
            {isNew ? 'Add Team Member' : `Edit: ${member.name}`}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-google-blue"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Position / Role *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Technical Lead, Member"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-google-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Domain / Team (Shift Domain) *
              </label>
              <select
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-google-blue capitalize"
              >
                <option value="technical">Technical Team</option>
                <option value="media">Media Team</option>
                <option value="events">Events Team</option>
                <option value="management">Management Team</option>
                <option value="lead">Chapter Leads</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Class / Year
            </label>
            <input
              type="text"
              value={formData.class}
              onChange={(e) => setFormData({ ...formData, class: e.target.value })}
              placeholder="e.g. CSE - 3rd Year"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-google-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Image URL
            </label>
            <input
              type="text"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="https://... or /assets/..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-google-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bio
            </label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-google-blue"
            />
          </div>

          <TagInput
            label="Tags / Skills"
            tags={tags}
            onChange={setTags}
            placeholder="Type to search tags/skills (e.g. React, Cloud, Python)..."
          />

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">LinkedIn</label>
              <input
                type="text"
                value={formData.linkedin}
                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                placeholder="URL"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">GitHub</label>
              <input
                type="text"
                value={formData.github}
                onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                placeholder="URL"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Instagram</label>
              <input
                type="text"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                placeholder="URL"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-google-blue hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-2"
            >
              <FaSave /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Helper: Identify Media Sub-Domain Ribbon (Video Editor, Graphics, Content) ---
const getMediaDomainRibbon = (member, domain) => {
  const isMedia =
    domain === 'media' ||
    member?.category === 'social' ||
    String(member?.team || '').toLowerCase().includes('media');

  if (!isMedia) return null;

  const roleStr = String(member?.role || '').toLowerCase();
  const skillsStr = Array.isArray(member?.tags)
    ? member.tags.join(' ').toLowerCase()
    : Array.isArray(member?.skills)
    ? member.skills.join(' ').toLowerCase()
    : '';
  const combined = `${roleStr} ${skillsStr}`;

  // Prioritize role title first so e.g. "Motion Graphics" in a Video Editor's skills doesn't override
  if (
    roleStr.includes('video') ||
    roleStr.includes('reel') ||
    (!roleStr.includes('graphic') &&
      !roleStr.includes('content') &&
      (combined.includes('video editing') || combined.includes('premiere') || combined.includes('davinci')))
  ) {
    return {
      label: 'Video Editor',
      glassClass:
        'bg-gradient-to-r from-blue-500/25 via-sky-100/65 to-indigo-500/25 dark:from-blue-500/35 dark:via-sky-300/20 dark:to-indigo-500/35 text-blue-950 dark:text-blue-50',
    };
  }

  if (
    roleStr.includes('graphic') ||
    roleStr.includes('design') ||
    (!roleStr.includes('content') &&
      (combined.includes('graphic design') ||
        combined.includes('figma') ||
        combined.includes('illustrator') ||
        combined.includes('visual arts')))
  ) {
    return {
      label: 'Graphics',
      glassClass:
        'bg-gradient-to-r from-fuchsia-500/25 via-pink-100/65 to-violet-500/25 dark:from-fuchsia-500/35 dark:via-pink-300/20 dark:to-violet-500/35 text-fuchsia-950 dark:text-fuchsia-50',
    };
  }

  if (
    roleStr.includes('content') ||
    combined.includes('content writing') ||
    combined.includes('copywriting')
  ) {
    return {
      label: 'Content',
      glassClass:
        'bg-gradient-to-r from-emerald-500/25 via-teal-100/65 to-cyan-500/25 dark:from-emerald-500/35 dark:via-teal-300/20 dark:to-cyan-500/35 text-emerald-950 dark:text-emerald-50',
    };
  }

  return null;
};

// --- Profile Card (List view on mobile, Original Grid Card on sm/desktop) ---
const ProfileCard = ({
  member,
  domain,
  onClick,
  color = '#4285F4',
  isAdmin,
  onEdit,
  onDelete,
  onMoveLeft,
  onMoveRight,
  canMoveLeft,
  canMoveRight
}) => {
  const mediaRibbon = getMediaDomainRibbon(member, domain);

  return (
    <motion.div
      layoutId={`card-${member.name}`}
      whileHover={{ y: -8 }}
      onClick={onClick}
      className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden cursor-pointer border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all duration-300 flex flex-row sm:flex-col items-center sm:items-stretch justify-between"
    >
      {/* 45-degree Tilted Liquid Glass Corner Ribbon for Media Sub-Domains */}
      {mediaRibbon && (
        <div
          className="pointer-events-none absolute top-0 left-0 z-20 w-24 h-24 sm:w-28 sm:h-28 overflow-hidden select-none"
          title={mediaRibbon.label}
        >
          <span
            className={`absolute block w-[95px] sm:w-[152px] top-[12px] -left-[28px] sm:top-[24px] sm:-left-[37px] -rotate-45 py-[2px] sm:py-[3px] text-center text-[5.5px] sm:text-[9px] font-extrabold uppercase tracking-[0.1em] backdrop-blur-md backdrop-saturate-150 border-y border-white/70 dark:border-white/25 shadow-[0_4px_14px_rgba(15,23,42,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-300 group-hover:brightness-110 ${mediaRibbon.glassClass}`}
          >
            {mediaRibbon.label}
          </span>
        </div>
      )}

      {/* Accent bar (Left bar in mobile list view, Top bar on desktop card) */}
      <div
        className="w-1 self-stretch sm:self-auto sm:h-1 sm:w-full shrink-0"
        style={{ backgroundColor: color }}
      />

      {/* Admin Action Bar (Only visible to admin) */}
      {isAdmin && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-20 flex items-center gap-1 bg-slate-900/90 dark:bg-slate-800/95 backdrop-blur-md px-2 py-1 rounded-xl shadow-lg border border-slate-700"
        >
          {canMoveLeft && (
            <button
              title="Move backward"
              onClick={onMoveLeft}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
              <FaArrowLeft size={11} />
            </button>
          )}
          {canMoveRight && (
            <button
              title="Move forward"
              onClick={onMoveRight}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
              <FaArrowRight size={11} />
            </button>
          )}
          <button
            title="Edit member"
            onClick={onEdit}
            className="p-1.5 text-google-blue hover:bg-google-blue/20 rounded-lg transition-colors"
          >
            <FaEdit size={11} />
          </button>
          <button
            title="Delete member"
            onClick={onDelete}
            className="p-1.5 text-google-red hover:bg-google-red/20 rounded-lg transition-colors"
          >
            <FaTrash size={11} />
          </button>
        </div>
      )}

      <div className="p-3.5 sm:p-6 md:p-8 flex flex-row sm:flex-col items-center text-left sm:text-center gap-3.5 sm:gap-0 flex-1 min-w-0">
        <div className="mb-0 sm:mb-6 relative group-hover:scale-105 transition-transform duration-300 shrink-0">
          <ProfileAvatar
            member={member}
            domain={domain || member?.domain}
            team={member?.team}
            color={color}
            size="custom"
            className="w-16 h-16 sm:w-28 sm:h-28"
          />
        </div>

        <div className="min-w-0 flex-1 sm:flex-none flex flex-col items-start sm:items-center w-full">
          <h3 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white mb-0.5 sm:mb-1 group-hover:text-google-blue transition-colors truncate max-w-full sm:whitespace-normal">
            {member.name}
          </h3>
          <p className="font-medium text-slate-500 dark:text-slate-400 mb-0.5 sm:mb-1 uppercase tracking-wider text-[10px] truncate max-w-full sm:whitespace-normal">
            {member.role}
          </p>
          {member.class && (
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1.5 sm:mb-4 flex items-center gap-1 truncate max-w-full">
              <FaGraduationCap size={10} className="shrink-0" />
              <span className="truncate">{member.class}</span>
            </p>
          )}
          {!member.class && <div className="hidden sm:block mb-4" />}

          <div className="flex flex-wrap justify-start sm:justify-center gap-1.5 sm:gap-2 mb-0 sm:mb-4">
            {member.tags?.slice(0, 2).map((tag, idx) => (
              <span
                key={idx}
                className="px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md bg-slate-50 dark:bg-slate-800 text-[9px] sm:text-[10px] font-mono text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-700"
              >
                {tag}
              </span>
            ))}
            {member.tags?.length > 2 && (
              <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md bg-slate-50 dark:bg-slate-800 text-[9px] sm:text-[10px] font-mono text-slate-400 border border-slate-100 dark:border-slate-700">
                +{member.tags.length - 2}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className={`pr-3.5 sm:pr-0 sm:w-full sm:pt-4 sm:pb-4 sm:border-t sm:border-slate-50 dark:sm:border-slate-800 flex justify-center items-center shrink-0 ${
          isAdmin ? 'mt-6 sm:mt-0' : ''
        }`}
      >
        <span className="text-xs font-semibold text-google-blue flex items-center gap-1">
          <span className="hidden sm:inline">View Profile</span> <FaExternalLinkAlt size={10} />
        </span>
      </div>
    </motion.div>
  );
};

// --- Domain Buttons Config ---
const DOMAIN_BUTTONS = [
  { key: 'technical', label: 'Technical', icon: FaCode, color: '#EA4335' },
  { key: 'media', label: 'Media', icon: FaCamera, color: '#4285F4' },
  { key: 'events', label: 'Events', icon: FaCalendarAlt, color: '#34A853' },
  { key: 'management', label: 'Management', icon: FaBullhorn, color: '#FBBC04' },
];
const VALID_DOMAINS = DOMAIN_BUTTONS.map((d) => d.key);

// --- Toggle Button with Domain Indicator Tooltip ---
const ToggleButton = ({
  icon: Icon,
  color,
  isActive,
  onClick,
  label,
  tooltip,
  showTooltip,
}) => (
  <button
    onClick={onClick}
    className="relative flex flex-col items-center justify-center transition-all duration-300 group"
  >
    {/* Staggered Domain Tooltip */}
    <AnimatePresence>
      {showTooltip && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.82 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.82 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="absolute -top-11 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center whitespace-nowrap"
        >
          <div
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide shadow-lg border flex items-center gap-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-800 dark:text-slate-100 border-slate-200/90 dark:border-slate-700/90"
            style={{
              boxShadow: `0 4px 14px -1px ${color}45`,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse"
              style={{ backgroundColor: color }}
            />
            <span>{tooltip}</span>
          </div>
          {/* Downward pointing triangle indicator */}
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-200 dark:border-t-slate-700 -mt-[1px]" />
        </motion.div>
      )}
    </AnimatePresence>

    <div
      className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center text-white shadow-md transition-all duration-300 
                ${isActive
          ? 'scale-110 ring-4 ring-offset-2 ring-offset-white dark:ring-offset-slate-950 shadow-lg'
          : 'hover:scale-105 opacity-80 hover:opacity-100 hover:shadow-lg'
        }`}
      style={{
        backgroundColor: color,
        boxShadow: isActive ? `0 10px 25px -5px ${color}60` : undefined,
      }}
    >
      <Icon className="text-xl md:text-2xl" />
    </div>
    <span
      className={`absolute -bottom-8 text-xs font-bold transition-all duration-300 ${isActive
          ? 'opacity-100 translate-y-0 text-slate-900 dark:text-white'
          : 'opacity-0 -translate-y-2 text-slate-500'
        }`}
    >
      {label}
    </span>
  </button>
);

const getDepartmentFromSearch = (search) => {
  const raw = (search || '').replace(/^\?/, '');
  if (!raw) return null;
  const match = raw
    .split('&')
    .map((part) => part.split('=')[0]?.toLowerCase())
    .find((key) => VALID_DOMAINS.includes(key));
  return match || null;
};

// --- Main Page Component ---
const Team = () => {
  usePageSEO({
    title: 'Core Team & Leads',
    description: 'Meet the executive chapter leads, organizers, and student domain directors driving GDG on Campus SATI Vidisha.',
    path: '/team',
  });
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const deptParam = getDepartmentFromSearch(location.search);
  const initialTeam = deptParam || 'technical';
  const [activeTeam, setActiveTeamState] = useState(initialTeam);
  const [selectedMember, setSelectedMember] = useState(null);
  const [activeTooltipDomain, setActiveTooltipDomain] = useState(null);

  const setActiveTeam = useCallback((domainKey) => {
    const nextDomain = VALID_DOMAINS.includes(domainKey) ? domainKey : 'technical';
    setActiveTeamState(nextDomain);
    const otherParams = (location.search || '')
      .replace(/^\?/, '')
      .split('&')
      .filter((part) => {
        if (!part) return false;
        const key = part.split('=')[0]?.toLowerCase();
        return !VALID_DOMAINS.includes(key) && key !== 'department';
      });
    const nextSearch = `?${[nextDomain, ...otherParams].join('&')}`;
    navigate({ pathname: location.pathname, search: nextSearch }, { replace: true });
  }, [navigate, location.pathname, location.search]);

  // Keep activeTeam synced if URL query changes externally
  useEffect(() => {
    const param = getDepartmentFromSearch(location.search);
    if (param && param !== activeTeam) {
      setActiveTeamState(param);
    }
  }, [location.search, activeTeam]);

  // Cycling sequential tooltips on inactive domain buttons (2s initial delay, 2s per domain, then next, and so on)
  useEffect(() => {
    setActiveTooltipDomain(null);
    const inactiveDomains = DOMAIN_BUTTONS.filter((d) => d.key !== activeTeam);
    if (inactiveDomains.length === 0) return;

    let step = 0; // 0 = 2s gap/initial delay, 1 = domain[0], 2 = domain[1], 3 = domain[2]

    const interval = setInterval(() => {
      step = (step + 1) % (inactiveDomains.length + 1);
      if (step === 0) {
        setActiveTooltipDomain(null);
      } else {
        setActiveTooltipDomain(inactiveDomains[step - 1].key);
      }
    }, 2000);

    return () => {
      clearInterval(interval);
      setActiveTooltipDomain(null);
    };
  }, [activeTeam]);

  // Leads & Teams data initialized from localStorage or initial fallback
  const [leadsList, setLeadsList] = useState(() => {
    try {
      const saved = localStorage.getItem('gdg_team_leads');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialLeads;
    } catch {
      return initialLeads;
    }
  });

  const [teamsData, setTeamsData] = useState(() => {
    try {
      const saved = localStorage.getItem('gdg_teams_data');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Object.keys(parsed).length > 0
        ? parsed
        : initialTeams;
    } catch {
      return initialTeams;
    }
  });

  const [isLoading, setIsLoading] = useState(true);

  // Fetch team members directly from MongoDB backend
  const fetchTeamFromDb = useCallback(async (skipCache = false) => {
    try {
      const res = await api.team.getAll(skipCache);
      const members = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      if (members.length > 0) {
        const { leads, teams } = groupMembersByDomain(members);
        setLeadsList(leads);
        setTeamsData(teams);
        try {
          localStorage.setItem('gdg_team_leads', JSON.stringify(leads));
          localStorage.setItem('gdg_teams_data', JSON.stringify(teams));
        } catch {}
      }
    } catch (err) {
      console.warn('Could not fetch team from DB, using cache/fallback:', err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeamFromDb();
  }, [fetchTeamFromDb]);

  const saveLeadsToStorage = (updated) => {
    setLeadsList(updated);
    try {
      localStorage.setItem('gdg_team_leads', JSON.stringify(updated));
    } catch { }
  };

  const saveTeamsToStorage = (updated) => {
    setTeamsData(updated);
    try {
      localStorage.setItem('gdg_teams_data', JSON.stringify(updated));
    } catch { }
  };

  // Edit Modal State
  const [editingTarget, setEditingTarget] = useState(null); // { type: 'lead' | 'team', teamKey?: string, index: number, member: object, isNew?: boolean }

  // Lead Actions
  const handleMoveLead = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= leadsList.length) return;
    const updated = [...leadsList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    saveLeadsToStorage(updated);

    if (isAdmin) {
      const orderedIds = updated.map((m) => m._id).filter(Boolean);
      if (orderedIds.length > 0) {
        try {
          await api.team.reorder(orderedIds);
        } catch (err) {
          console.error('Failed to sync lead reorder with DB:', err);
        }
      }
    }
  };

  const handleDeleteLead = async (index) => {
    const member = leadsList[index];
    if (!member) return;
    if (window.confirm(`Delete chapter lead "${member.name}"?`)) {
      const updated = leadsList.filter((_, i) => i !== index);
      saveLeadsToStorage(updated);
      if (member._id) {
        try {
          await api.team.delete(member._id);
        } catch (err) {
          console.error('Failed to delete lead from DB:', err);
        }
      }
    }
  };

  // Team Member Actions
  const handleMoveMember = async (teamKey, index, direction) => {
    const members = [...teamsData[teamKey].members];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= members.length) return;
    const temp = members[index];
    members[index] = members[targetIndex];
    members[targetIndex] = temp;
    saveTeamsToStorage({
      ...teamsData,
      [teamKey]: { ...teamsData[teamKey], members },
    });

    if (isAdmin) {
      const orderedIds = members.map((m) => m._id).filter(Boolean);
      if (orderedIds.length > 0) {
        try {
          await api.team.reorder(orderedIds);
        } catch (err) {
          console.error('Failed to sync member reorder with DB:', err);
        }
      }
    }
  };

  const handleDeleteMember = async (teamKey, index) => {
    const member = teamsData[teamKey]?.members?.[index];
    if (!member) return;
    if (window.confirm(`Delete team member "${member.name}"?`)) {
      const members = teamsData[teamKey].members.filter((_, i) => i !== index);
      saveTeamsToStorage({
        ...teamsData,
        [teamKey]: { ...teamsData[teamKey], members },
      });
      if (member._id) {
        try {
          await api.team.delete(member._id);
        } catch (err) {
          console.error('Failed to delete member from DB:', err);
        }
      }
    }
  };

  // Save changes from Edit Modal with Domain Shifting & DB sync
  const handleSaveMember = async (savedMember, newDomain) => {
    if (!editingTarget) return;
    const { type, teamKey, index, isNew } = editingTarget;
    const originalDomain = type === 'lead' ? 'lead' : teamKey;
    const targetDomain = newDomain || originalDomain;

    const targetCategory = targetDomain === 'lead' ? 'lead' : targetDomain === 'media' ? 'social' : targetDomain;
    const domainColors = {
      lead: '#4285F4',
      technical: '#EA4335',
      media: '#4285F4',
      events: '#34A853',
      management: '#FBBC04',
    };

    const payload = {
      name: savedMember.name,
      role: savedMember.role,
      subRole: savedMember.class || savedMember.subRole || '',
      category: targetCategory,
      bio: savedMember.bio || '',
      skills: Array.isArray(savedMember.tags) ? savedMember.tags : (savedMember.skills || []),
      image: savedMember.image || '',
      color: savedMember.color || domainColors[targetDomain] || '#4285F4',
      socials: {
        linkedin: savedMember.socials?.linkedin || '',
        github: savedMember.socials?.github || '',
        instagram: savedMember.socials?.instagram || '',
        twitter: savedMember.socials?.twitter || '',
      },
    };

    if (isNew) {
      try {
        const res = await api.team.create(payload);
        if (res?.data?._id) {
          savedMember._id = res.data._id;
          savedMember.id = res.data._id;
        }
      } catch (err) {
        console.error('Failed to create team member in DB:', err);
      }
    } else if (savedMember._id || savedMember.id) {
      try {
        await api.team.update(savedMember._id || savedMember.id, payload);
      } catch (err) {
        console.error('Failed to update team member in DB:', err);
      }
    }

    let updatedLeads = [...leadsList];
    let updatedTeams = { ...teamsData };

    if (isNew) {
      if (targetDomain === 'lead') {
        updatedLeads.push({ ...savedMember, team: 'Lead', domain: 'lead' });
      } else {
        const teamObj = updatedTeams[targetDomain] || updatedTeams.technical;
        updatedTeams[targetDomain] = {
          ...teamObj,
          members: [...teamObj.members, { ...savedMember, team: teamObj.title, domain: targetDomain }],
        };
        setActiveTeam(targetDomain);
      }
    } else {
      if (targetDomain === originalDomain) {
        if (originalDomain === 'lead') {
          updatedLeads[index] = savedMember;
        } else {
          const members = [...updatedTeams[originalDomain].members];
          members[index] = savedMember;
          updatedTeams[originalDomain] = { ...updatedTeams[originalDomain], members };
        }
      } else {
        // Shifting domain!
        if (originalDomain === 'lead') {
          updatedLeads = updatedLeads.filter((_, i) => i !== index);
        } else {
          const origMembers = updatedTeams[originalDomain].members.filter((_, i) => i !== index);
          updatedTeams[originalDomain] = { ...updatedTeams[originalDomain], members: origMembers };
        }

        if (targetDomain === 'lead') {
          updatedLeads.push({ ...savedMember, team: 'Lead', domain: 'lead' });
        } else {
          const targetTeamObj = updatedTeams[targetDomain] || updatedTeams.technical;
          updatedTeams[targetDomain] = {
            ...targetTeamObj,
            members: [...targetTeamObj.members, { ...savedMember, team: targetTeamObj.title, domain: targetDomain }],
          };
          setActiveTeam(targetDomain);
        }
      }
    }

    saveLeadsToStorage(updatedLeads);
    saveTeamsToStorage(updatedTeams);
    fetchTeamFromDb(true);
  };

  return (
    <div className="min-h-screen pb-10 bg-white dark:bg-slate-950 transition-colors duration-500">
      {/* Header Banner - Standardized across pages */}
      <div className="relative bg-slate-50/70 dark:bg-slate-900/40 pt-8 pb-10 border-b border-slate-200/60 dark:border-slate-800/60 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-google-blue/10 text-google-blue border border-google-blue/20 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-4">
            Community
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
            Meet The <span className="text-google-blue">GDG</span> Crew
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Passionate leaders and members powering our community.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 space-y-20">
        {/* Leads Section */}
        <div className="flex flex-col items-center">
          <div className="flex items-center justify-between w-full mb-10">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-200 dark:to-slate-800"></div>
            <div className="flex items-center gap-3 px-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center uppercase tracking-wide">
                Chapter Leads
              </h2>
              {isAdmin && (
                <button
                  onClick={() =>
                    setEditingTarget({
                      type: 'lead',
                      index: -1,
                      member: { name: '', role: 'Lead', class: '', bio: '', tags: [] },
                      isNew: true,
                    })
                  }
                  className="flex items-center gap-1 px-3 py-1 bg-google-blue text-white rounded-lg text-xs font-bold shadow hover:bg-blue-600 transition-colors"
                >
                  <FaPlus size={10} /> Add Lead
                </button>
              )}
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-200 dark:to-slate-800"></div>
          </div>

          {isLoading && leadsList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <FaSpinner className="animate-spin text-3xl text-google-blue mb-3" />
              <p className="text-xs font-semibold">Loading team members...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 w-full">
              {leadsList.map((member, i) => (
              <ProfileCard
                key={i}
                member={member}
                domain="lead"
                onClick={() => setSelectedMember({ ...member, domain: 'lead', themeColor: '#57caff' })}
                color="#57caff"
                isAdmin={isAdmin}
                canMoveLeft={i > 0}
                canMoveRight={i < leadsList.length - 1}
                onMoveLeft={() => handleMoveLead(i, -1)}
                onMoveRight={() => handleMoveLead(i, 1)}
                onEdit={() =>
                  setEditingTarget({
                    type: 'lead',
                    index: i,
                    member,
                    isNew: false,
                  })
                }
                onDelete={() => handleDeleteLead(i)}
              />
            ))}
            </div>
          )}
        </div>

        {/* Team Toggles & Grid */}
        <div className="flex flex-col items-center space-y-12">
          {/* Toggles */}
          <div className="flex flex-wrap justify-center gap-8 md:gap-12 pt-6">
            {DOMAIN_BUTTONS.map((domain) => {
              const count = teamsData[domain.key]?.members?.length || 0;
              const isCurrent = activeTeam === domain.key;
              const isTooltipVisible = !isCurrent && activeTooltipDomain === domain.key;
              const tooltipLabel = `${domain.label} • ${count} ${count === 1 ? 'member' : 'members'}`;

              return (
                <ToggleButton
                  key={domain.key}
                  icon={domain.icon}
                  color={domain.color}
                  isActive={isCurrent}
                  onClick={() => setActiveTeam(domain.key)}
                  label={domain.label}
                  tooltip={tooltipLabel}
                  showTooltip={isTooltipVisible}
                />
              );
            })}
          </div>

          {/* Active Team Grid */}
          <AnimatePresence mode="wait">
            {activeTeam ? (
              <motion.div
                key={activeTeam}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="w-full"
              >
                <div className="text-center mb-10 flex flex-col items-center">
                  <h2
                    className="text-3xl md:text-4xl font-bold mb-2"
                    style={{ color: teamsData[activeTeam]?.color }}
                  >
                    {teamsData[activeTeam]?.title}
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 mb-3">Powering the community forward</p>
                  {isAdmin && (
                    <button
                      onClick={() =>
                        setEditingTarget({
                          type: 'team',
                          teamKey: activeTeam,
                          index: -1,
                          member: {
                            name: '',
                            role: `${teamsData[activeTeam].title} Member`,
                            class: '',
                            bio: '',
                            tags: [],
                          },
                          isNew: true,
                        })
                      }
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold shadow hover:opacity-90 transition-opacity"
                    >
                      <FaPlus size={10} /> Add Member to {teamsData[activeTeam].title}
                    </button>
                  )}
                </div>
                {teamsData[activeTeam]?.members?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                    {teamsData[activeTeam]?.members?.map((member, i) => (
                      <ProfileCard
                        key={member._id || i}
                        member={{ ...member, team: teamsData[activeTeam]?.title }}
                        domain={activeTeam}
                        onClick={() =>
                          setSelectedMember({
                            ...member,
                            domain: activeTeam,
                            team: teamsData[activeTeam]?.title,
                            themeColor: teamsData[activeTeam]?.color,
                          })
                        }
                        color={teamsData[activeTeam]?.color}
                        isAdmin={isAdmin}
                        canMoveLeft={i > 0}
                        canMoveRight={i < (teamsData[activeTeam]?.members?.length || 0) - 1}
                        onMoveLeft={() => handleMoveMember(activeTeam, i, -1)}
                        onMoveRight={() => handleMoveMember(activeTeam, i, 1)}
                        onEdit={() =>
                          setEditingTarget({
                            type: 'team',
                            teamKey: activeTeam,
                            index: i,
                            member,
                            isNew: false,
                          })
                        }
                        onDelete={() => handleDeleteMember(activeTeam, i)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <p className="text-sm">No members currently in {teamsData[activeTeam]?.title || 'this team'}.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-slate-400 py-10"
              >
                <p className="text-lg">Select a team button above to view members</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Chapter Governance & Domain Structure */}
        <section className="pt-12 border-t border-slate-200/80 dark:border-slate-800">
          <div className="max-w-3xl mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-google-blue/10 text-google-blue text-[11px] font-bold uppercase tracking-wider mb-3">
              Chapter Structure
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-3">
              How Our Four Core Domains Operate
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              GDG on Campus SATI Vidisha is organized by student leads collaborating across four specialized teams—enabling high-quality engineering workshops, hackathons, creative storytelling, and community operations throughout the academic year.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <article className="bg-slate-50/80 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Technical Team</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Conducts coding workshops, maintains open-source chapter web infrastructure, mentors Cloud Study Jams, and reviews hackathon prototypes.
              </p>
            </article>
            <article className="bg-slate-50/80 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Media &amp; Design Team</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Crafts visual brand identities, event posters, UI motion reels, and photography coverage across Instagram, YouTube, and LinkedIn.
              </p>
            </article>
            <article className="bg-slate-50/80 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Events Team</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Designs hackathon schedules, coordinates speaker sessions, manages participant check-ins, and oversees interactive stage engagement.
              </p>
            </article>
            <article className="bg-slate-50/80 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Management Team</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Handles campus partnerships, sponsor outreach, institutional approvals at SATI Vidisha, and cross-college collaboration logistics.
              </p>
            </article>
          </div>
        </section>
      </div>

      {/* Global Profile Details Modal (Exact Original) */}
      <AnimatePresence>
        {selectedMember && (
          <ProfileModal member={selectedMember} onClose={() => setSelectedMember(null)} />
        )}
      </AnimatePresence>

      {/* Admin Member Edit/Add Modal */}
      {editingTarget && (
        <MemberEditModal
          member={editingTarget.member}
          isNew={editingTarget.isNew}
          currentDomain={editingTarget.type === 'lead' ? 'lead' : editingTarget.teamKey}
          onClose={() => setEditingTarget(null)}
          onSave={handleSaveMember}
        />
      )}
    </div>
  );
};

export default Team;
