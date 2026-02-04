#!/usr/bin/env node
/**
 * Converts a Claude Code session JSONL file to readable Markdown
 * Usage: node session-to-markdown.js <session.jsonl> [output.md]
 */

const fs = require('fs');
const path = require('path');

const inputFile = process.argv[2];
const outputFile = process.argv[3];

if (!inputFile) {
  console.error('Usage: node session-to-markdown.js <session.jsonl> [output.md]');
  console.error('\nFind sessions in: ~/.claude/projects/<project-folder>/');
  process.exit(1);
}

const lines = fs.readFileSync(inputFile, 'utf8').split('\n').filter(l => l.trim());

let markdown = '# Claude Code Session Transcript\n\n';
markdown += `Generated: ${new Date().toISOString()}\n\n---\n\n`;

for (const line of lines) {
  try {
    const entry = JSON.parse(line);

    if (entry.type === 'user') {
      markdown += '## User\n\n';
      if (entry.message?.content) {
        // Handle array of content blocks or string
        if (Array.isArray(entry.message.content)) {
          for (const block of entry.message.content) {
            if (block.type === 'text') {
              markdown += block.text + '\n\n';
            } else if (block.type === 'tool_result') {
              markdown += `> Tool result (${block.tool_use_id}):\n> ${String(block.content).slice(0, 200)}...\n\n`;
            }
          }
        } else {
          markdown += entry.message.content + '\n\n';
        }
      }
      markdown += '---\n\n';
    }

    if (entry.type === 'assistant') {
      markdown += '## Assistant\n\n';
      if (entry.message?.content) {
        if (Array.isArray(entry.message.content)) {
          for (const block of entry.message.content) {
            if (block.type === 'text') {
              markdown += block.text + '\n\n';
            } else if (block.type === 'tool_use') {
              markdown += `\`\`\`\n[Tool: ${block.name}]\n\`\`\`\n\n`;
            }
          }
        } else {
          markdown += entry.message.content + '\n\n';
        }
      }
      markdown += '---\n\n';
    }

  } catch (e) {
    // Skip unparseable lines
  }
}

if (outputFile) {
  fs.writeFileSync(outputFile, markdown);
  console.log(`Written to ${outputFile}`);
} else {
  console.log(markdown);
}
