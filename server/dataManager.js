const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

class DataManager {
    async readData() {
        try {
            const data = await fs.readFile(DATA_FILE, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error("Error reading data:", error);
            // Return default structure if file doesn't exist or is corrupt
            return { groups: [], admin: { username: "root", password: "password" } };
        }
    }

    async writeData(data) {
        try {
            await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error("Error writing data:", error);
            throw error;
        }
    }

    async getGroups() {
        const data = await this.readData();
        return data.groups;
    }

    async saveGroup(group) {
        const data = await this.readData();
        const existingIndex = data.groups.findIndex(g => g.id === group.id);
        
        if (existingIndex >= 0) {
            data.groups[existingIndex] = group;
        } else {
            data.groups.push(group);
        }
        
        await this.writeData(data);
        return group;
    }

    async getGroupById(id) {
        const data = await this.readData();
        return data.groups.find(g => g.id === id);
    }
    
    async deleteGroup(id) {
        const data = await this.readData();
        data.groups = data.groups.filter(g => g.id !== id);
        await this.writeData(data);
    }

    async getAdminCredentials() {
        const data = await this.readData();
        return data.admin;
    }
}

module.exports = new DataManager();
