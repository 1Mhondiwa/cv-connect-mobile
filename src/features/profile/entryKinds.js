import { plural } from '../../lib/format';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const SKILL = {
  name: 'skill', heading: 'Skills', icon: 'construct-outline', path: '/freelancer/skills', idKey: 'freelancer_skill_id', fixedField: 'skill_name',
  title: (skill) => skill.skill_name,
  lines: (skill) => [`${skill.proficiency_level} · ${plural(skill.years_experience || 0, 'year')}`],
  fields: [
    { name: 'skill_name', input: { label: 'Skill', required: true } },
    { name: 'proficiency_level', initial: 'Intermediate', input: { label: 'Level', options: LEVELS } },
    { name: 'years_experience', initial: 1, input: { label: 'Years', kind: 'number' } },
  ],
};

export const WORK = {
  name: 'job', heading: 'Work experience', icon: 'briefcase-outline', path: '/freelancer/work-experience', idKey: 'id',
  title: (job) => job.title,
  lines: (job) => [job.company, [job.start_date, job.end_date || 'Present'].filter(Boolean).join(' – '), job.description],
  fields: [
    { name: 'title', input: { label: 'Job title', required: true } },
    { name: 'company', input: { label: 'Company', required: true } },
    { name: 'start_date', input: { label: 'From', placeholder: '2022' } },
    { name: 'end_date', input: { label: 'To', placeholder: 'Present' } },
    { name: 'description', input: { label: 'What you did', rows: 4 } },
  ],
};

export const EDUCATION = {
  name: 'qualification', heading: 'Education', icon: 'school-outline', path: '/freelancer/education', idKey: 'id',
  title: (item) => [item.degree, item.field].filter(Boolean).join(', '),
  lines: (item) => [[item.institution, item.year].filter(Boolean).join(' · ')],
  fields: [
    { name: 'degree', input: { label: 'Qualification', required: true } },
    { name: 'field', input: { label: 'Subject' } },
    { name: 'institution', input: { label: 'School or university', required: true } },
    { name: 'year', input: { label: 'Year', placeholder: '2021' } },
  ],
};
