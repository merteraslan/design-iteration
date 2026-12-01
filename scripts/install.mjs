#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const skillName = 'design-iteration';
const skillSource = fileURLToPath(new URL('../skills/design-iteration/', import.meta.url));
const { members } = JSON.parse(readFileSync(join(skillSource, 'references', 'board-sources.json'), 'utf8'));

const destinations = {
  codex: { project: '.agents/skills', global: '.agents/skills' },
  'claude-code': { project: '.claude/skills', global: '.claude/skills' },
  antigravity: { project: '.agents/skills', global: '.gemini/config/skills' },
};

function git(directory, ...args) {
  return execFileSync('git', ['-C', directory, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).trim();
}

function fetchMember(member, agent, workDir, destination) {
  const sourceDir = member.directories?.[agent] ?? member.directory;
  mkdirSync(workDir);
  git(workDir, 'init', '--quiet');
  git(workDir, 'config', 'core.autocrlf', 'false');
  git(workDir, 'config', 'core.longpaths', 'true');
  git(workDir, 'remote', 'add', 'origin', member.repository);
  git(workDir, 'fetch', '--quiet', '--depth=1', '--filter=blob:none', 'origin', member.commit);
  if (git(workDir, 'rev-parse', 'FETCH_HEAD') !== member.commit) {
    throw new Error(`Unexpected commit for ${member.name}.`);
  }
  git(workDir, 'sparse-checkout', 'set', '--cone', '--', sourceDir);
  git(workDir, 'checkout', '--quiet', '--detach', member.commit);

  const selectedSkill = join(workDir, sourceDir);
  const instructions = readFileSync(join(selectedSkill, 'SKILL.md'), 'utf8');
  if (!instructions.split(/\r?\n---\r?\n/, 1)[0].split(/\r?\n/).includes(`name: ${member.name}`)) {
    throw new Error(`Unexpected upstream skill name for ${member.name}.`);
  }
  cpSync(selectedSkill, destination, { recursive: true, errorOnExist: true, force: false });
  for (const notice of member.notices) {
    copyFileSync(join(workDir, notice), join(destination, notice));
  }
  console.log(`Prepared ${member.name} at ${member.commit.slice(0, 12)}`);
}

function installBoard(root, agent, replace) {
  const names = [skillName, ...members.map(member => member.name)];
  const existingNames = names.filter(name => lstatSync(join(root, name), { throwIfNoEntry: false }));
  if (!replace && existingNames.length) {
    throw new Error(`Existing skills in ${root}: ${existingNames.join(', ')}. Use --replace to keep a backup and install the pinned board.`);
  }

  git(process.cwd(), '--version');
  const parent = dirname(root);
  mkdirSync(parent, { recursive: true });
  const stage = mkdtempSync(join(parent, '.design-iteration-stage-'));
  const incoming = join(stage, 'incoming');
  const sources = join(stage, 'sources');
  let backup;
  const installed = [];
  const moved = [];

  try {
    mkdirSync(incoming);
    mkdirSync(sources);
    cpSync(skillSource, join(incoming, skillName), { recursive: true });
    for (const member of members) {
      fetchMember(member, agent, join(sources, member.name), join(incoming, member.name));
    }

    mkdirSync(root, { recursive: true });
    for (const name of names) {
      const target = join(root, name);
      if (lstatSync(target, { throwIfNoEntry: false })) {
        if (!replace) throw new Error(`${target} appeared during installation.`);
        backup ??= mkdtempSync(join(parent, 'design-iteration-backup-'));
        renameSync(target, join(backup, name));
        moved.push(name);
      }
      renameSync(join(incoming, name), target);
      installed.push(name);
    }
  } catch (error) {
    try {
      for (const name of installed.reverse()) renameSync(join(root, name), join(incoming, name));
      for (const name of moved.reverse()) renameSync(join(backup, name), join(root, name));
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], `Installation and rollback failed.${backup ? ` Original copies are in ${backup}.` : ''}`);
    }
    throw error;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }

  console.log(`Installed Design Iteration and its board in ${root}`);
  if (backup) console.log(`Previous skills are in ${backup}`);
}

function main() {
  const { values } = parseArgs({
    options: {
      agent: { type: 'string' },
      global: { type: 'boolean', default: false },
      replace: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    console.log('Usage: design-iteration --agent <codex|claude-code|antigravity> [--global] [--replace]');
    return;
  }
  if (!Object.hasOwn(destinations, values.agent)) {
    throw new Error('Choose an agent with --agent codex, --agent claude-code, or --agent antigravity.');
  }
  const scope = values.global ? 'global' : 'project';
  const root = resolve(values.global ? homedir() : process.cwd(), destinations[values.agent][scope]);
  installBoard(root, values.agent, values.replace);
}

try {
  main();
} catch (error) {
  console.error(`Design Iteration installation failed. ${error.message}`);
  for (const cause of error.errors ?? []) console.error(cause.message);
  process.exitCode = 1;
}
