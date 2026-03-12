import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const APPLICATIONS_FILE = path.join(DATA_DIR, 'applications.json');
const LINKS_FILE = path.join(DATA_DIR, 'links.json');

function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

function readJSON(filePath) {
    ensureDataDir();
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify([], null, 2));
        return [];
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
}

function writeJSON(filePath, data) {
    ensureDataDir();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Links
export function getLinks() {
    return readJSON(LINKS_FILE);
}

export function getLinkByToken(token) {
    const links = getLinks();
    return links.find(l => l.token === token);
}

export function createLink(linkData) {
    const links = getLinks();
    links.push(linkData);
    writeJSON(LINKS_FILE, links);
    return linkData;
}

export function updateLink(token, updates) {
    const links = getLinks();
    const index = links.findIndex(l => l.token === token);
    if (index === -1) return null;
    links[index] = { ...links[index], ...updates };
    writeJSON(LINKS_FILE, links);
    return links[index];
}

// Applications
export function getApplications() {
    return readJSON(APPLICATIONS_FILE);
}

export function getApplicationById(id) {
    const apps = getApplications();
    return apps.find(a => a.id === id);
}

export function createApplication(appData) {
    const apps = getApplications();
    apps.push(appData);
    writeJSON(APPLICATIONS_FILE, apps);
    return appData;
}

export function deleteApplication(id) {
    let apps = getApplications();
    apps = apps.filter(a => a.id !== id);
    writeJSON(APPLICATIONS_FILE, apps);
}
