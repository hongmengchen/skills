const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const skills = fs.readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'SKILL.md')))
  .map(entry => {
    const file = fs.readFileSync(path.join(root, entry.name, 'SKILL.md'), 'utf8');
    const frontmatter = file.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!frontmatter) throw new Error(`${entry.name}: missing frontmatter`);
    const name = frontmatter[1].match(/^name:\s*(.+)\s*$/m)?.[1]?.trim();
    const match = frontmatter[1].match(/^description:\s*(.*)(?:\r?\n((?:[ \t]+.*(?:\r?\n|$))+))?/m);
    if (!name || !match) throw new Error(`${entry.name}: missing name or description`);
    let description = match[1].trim();
    if (/^[>|][-+]?\s*$/.test(description)) description = (match[2] || '').trim().replace(/\s*\r?\n\s*/g, ' ');
    else description = description.replace(/^(['"])(.*)\1$/, '$2');
    if (!description) throw new Error(`${entry.name}: empty description`);
    return { name, description, path: entry.name, category: entry.name.startsWith('seekgoal-') ? 'SeekGoal' : '工具与工作流' };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));
fs.writeFileSync(path.join(root, 'site', 'skills.json'), JSON.stringify(skills, null, 2) + '\n');
console.log(`Indexed ${skills.length} skills`);
