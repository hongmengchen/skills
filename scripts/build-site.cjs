const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const skillsDir = path.join(root, 'skills');
const categories = new Set(['git', 'seekgoal', 'naming', 'tools', 'skills']);
const skills = fs.readdirSync(skillsDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && fs.existsSync(path.join(skillsDir, entry.name, 'SKILL.md')))
  .map(entry => {
    const file = fs.readFileSync(path.join(skillsDir, entry.name, 'SKILL.md'), 'utf8');
    const frontmatter = file.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!frontmatter) throw new Error(`${entry.name}: missing frontmatter`);
    const name = frontmatter[1].match(/^name:\s*(.+)\s*$/m)?.[1]?.trim();
    const match = frontmatter[1].match(/^description:\s*(.*)(?:\r?\n((?:[ \t]+.*(?:\r?\n|$))+))?/m);
    const category = frontmatter[1].match(/^metadata:\s*\r?\n(?:[ \t]+.*\r?\n)*?[ \t]+category:\s*([a-z]+)\s*$/m)?.[1];
    if (!name || name !== entry.name || !match || !categories.has(category)) throw new Error(`${entry.name}: invalid name, description or category`);
    let description = match[1].trim();
    if (/^[>|][-+]?\s*$/.test(description)) description = (match[2] || '').trim().replace(/\s*\r?\n\s*/g, ' ');
    else description = description.replace(/^(['"])(.*)\1$/, '$2');
    if (!description) throw new Error(`${entry.name}: empty description`);
    return { name, description, path: `skills/${entry.name}`, category, content: file.slice(frontmatter[0].length).trim() };
  }).sort((a, b) => a.name.localeCompare(b.name, 'en'));
fs.writeFileSync(path.join(root, 'src', 'catalog.json'), JSON.stringify(skills, null, 2) + '\n');
console.log(`Indexed ${skills.length} skills`);
