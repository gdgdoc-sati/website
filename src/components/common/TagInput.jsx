import React, { useState, useRef, useEffect, useMemo } from 'react';
import { FaTimes, FaPlus, FaCheck } from 'react-icons/fa';
import { PREDEFINED_SKILLS } from '../../data/skillsData';

/**
 * TagInput component with live autocomplete suggestions and chip management.
 * Allows adding skills/tags via suggestions click, Enter key, or comma.
 * Each tag has a cross button to remove it.
 */
const TagInput = ({
  label = 'Skills / Technologies',
  tags = [],
  onChange,
  placeholder = 'Type a skill (e.g. React, Cloud, Python)...',
  reservedTags = PREDEFINED_SKILLS,
  maxTags = 20,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter suggestions based on typed inputVal and exclude already-added tags
  const suggestions = useMemo(() => {
    const query = inputVal.trim().toLowerCase();
    if (!query) return [];

    const existingLower = new Set(tags.map((t) => t.toLowerCase()));

    // Separate into startsWith and contains for smart sorting
    const startsWith = [];
    const contains = [];

    for (const skill of reservedTags) {
      if (existingLower.has(skill.toLowerCase())) continue;
      const lowerSkill = skill.toLowerCase();
      if (lowerSkill.startsWith(query)) {
        startsWith.push(skill);
      } else if (lowerSkill.includes(query)) {
        contains.push(skill);
      }
    }

    return [...startsWith, ...contains].slice(0, 10);
  }, [inputVal, tags, reservedTags]);

  const addTag = (tagToAdd) => {
    const trimmed = (tagToAdd || '').trim();
    if (!trimmed) return;
    if (tags.length >= maxTags) return;

    // Check case-insensitive duplicate
    const exists = tags.some((t) => t.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      onChange?.([...tags, trimmed]);
    }

    setInputVal('');
    setIsOpen(false);
    setHighlightedIndex(-1);
    // Keep focus so user can immediately type another skill without typing commas
    setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
  };

  const removeTag = (indexToRemove) => {
    const updated = tags.filter((_, i) => i !== indexToRemove);
    onChange?.(updated);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen && suggestions.length > 0) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (isOpen && highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        addTag(suggestions[highlightedIndex]);
      } else if (inputVal.trim()) {
        addTag(inputVal);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    } else if (e.key === 'Backspace' && !inputVal && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const isExactMatch = suggestions.some(
    (s) => s.toLowerCase() === inputVal.trim().toLowerCase()
  );

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
          <span>{label}</span>
          <span className="text-[10px] font-normal text-slate-400">
            {tags.length}/{maxTags} added (click suggestion to add)
          </span>
        </label>
      )}

      {/* Main input container with chips and text field */}
      <div className="w-full min-h-[46px] p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus-within:border-google-blue focus-within:ring-1 focus-within:ring-google-blue/30 transition-all flex flex-wrap items-center gap-1.5">
        {/* Render Selected Tag Chips */}
        {tags.map((tag, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-google-blue/10 dark:bg-google-blue/20 text-google-blue dark:text-blue-300 text-xs font-semibold border border-google-blue/20 group animate-in fade-in zoom-in-95 duration-150"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(idx);
              }}
              title={`Remove ${tag}`}
              className="p-0.5 rounded-md hover:bg-google-blue/20 text-google-blue dark:text-blue-300 hover:text-google-red transition-colors cursor-pointer"
            >
              <FaTimes size={10} />
            </button>
          </span>
        ))}

        {/* Text Input for Typing Characters */}
        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={(e) => {
            setInputVal(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => {
            if (inputVal.trim()) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : 'Add more...'}
          className="flex-1 min-w-[140px] bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none px-1 py-0.5"
        />

        {inputVal.trim() && (
          <button
            type="button"
            onClick={() => addTag(inputVal)}
            className="px-2 py-1 rounded-lg bg-google-blue text-white text-xs font-bold hover:bg-blue-600 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
            title="Add typed tag"
          >
            <FaPlus size={10} /> Add
          </button>
        )}
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && (suggestions.length > 0 || (inputVal.trim() && !isExactMatch)) && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl py-1 z-[350] max-h-56 overflow-y-auto backdrop-blur-md">
          <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <span>Suggested Skills</span>
            <span>Click or press Enter</span>
          </div>

          {suggestions.map((skill, index) => {
            const isHighlighted = index === highlightedIndex;
            return (
              <button
                key={skill}
                type="button"
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => addTag(skill)}
                className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  isHighlighted
                    ? 'bg-google-blue/10 dark:bg-google-blue/20 text-google-blue dark:text-blue-300 font-bold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{skill}</span>
                <span className="text-[10px] text-google-blue opacity-75">
                  <FaPlus size={9} />
                </span>
              </button>
            );
          })}

          {/* Option to add custom non-reserved tag */}
          {inputVal.trim() && !isExactMatch && (
            <button
              type="button"
              onClick={() => addTag(inputVal)}
              className="w-full text-left px-3.5 py-2 text-xs text-google-blue dark:text-blue-400 font-bold hover:bg-google-blue/5 dark:hover:bg-google-blue/10 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <FaPlus size={10} /> Add custom: "{inputVal.trim()}"
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default TagInput;

