import fs from 'fs';
import path from 'path';

const configPath = path.join(process.cwd(), 'config', 'config.json');

export function getConfig() {
  const data = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(data);
}

export function updateConfig(key, value) {
  const config = getConfig();
  config[key] = value;
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}