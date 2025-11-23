const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const dataManager = require('./dataManager');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// --- Admin Routes ---

app.post('/api/admin/login', async (req, res) => {
    const { username, password } = req.body;
    const adminCreds = await dataManager.getAdminCredentials();

    if (username === adminCreds.username && password === adminCreds.password) {
        res.json({ success: true, token: 'admin-token-placeholder' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.get('/api/admin/data', async (req, res) => {
    // In a real app, verify token here
    const groups = await dataManager.getGroups();
    res.json(groups);
});

app.delete('/api/admin/groups/:id', async (req, res) => {
    await dataManager.deleteGroup(req.params.id);
    res.json({ success: true });
});

// --- Group Routes ---

app.post('/api/groups', async (req, res) => {
    const { name, isPrivate, password, creatorName } = req.body;

    const groups = await dataManager.getGroups();
    if (groups.find(g => g.name === name)) {
        return res.status(400).json({ success: false, message: 'Group name already exists' });
    }

    const newGroup = {
        id: uuidv4(),
        name,
        isPrivate,
        password: isPrivate ? password : null,
        code: uuidv4().substring(0, 6).toUpperCase(), // Simple 6-char code
        participants: [],
        matches: {}, // { giverId: receiverId }
        isShuffled: false,
        createdAt: new Date().toISOString()
    };

    // Add creator as first participant
    // NOTE: In a real app, we might want to separate "creating" from "joining", 
    // but for simplicity, the creator automatically joins.
    // However, the prompt implies the creator invites others. 
    // Let's just create the group first.

    await dataManager.saveGroup(newGroup);
    res.json({ success: true, group: newGroup });
});

app.post('/api/groups/join', async (req, res) => {
    const { groupCode, username, password } = req.body;

    const groups = await dataManager.getGroups();
    const group = groups.find(g => g.code === groupCode);

    if (!group) {
        return res.status(404).json({ success: false, message: 'Group not found' });
    }

    if (group.isPrivate && group.password !== password) {
        return res.status(401).json({ success: false, message: 'Incorrect password' });
    }

    if (group.participants.find(p => p.username === username)) {
        // User already in group, just return success (re-login)
        return res.json({ success: true, group, userId: group.participants.find(p => p.username === username).id });
    }

    if (group.isShuffled) {
        return res.status(400).json({ success: false, message: 'Group already shuffled, cannot join' });
    }

    const newParticipant = {
        id: uuidv4(),
        username,
        wishlist: ""
    };

    group.participants.push(newParticipant);
    await dataManager.saveGroup(group);

    res.json({ success: true, group, userId: newParticipant.id });
});

app.get('/api/groups/:id', async (req, res) => {
    const group = await dataManager.getGroupById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    // Hide password in response
    const { password, ...safeGroup } = group;
    res.json(safeGroup);
});

app.post('/api/groups/:id/wishlist', async (req, res) => {
    const { userId, wishlist } = req.body;
    const group = await dataManager.getGroupById(req.params.id);

    if (!group) return res.status(404).json({ message: 'Group not found' });

    const participant = group.participants.find(p => p.id === userId);
    if (!participant) return res.status(404).json({ message: 'Participant not found' });

    participant.wishlist = wishlist;
    await dataManager.saveGroup(group);

    res.json({ success: true });
});

app.post('/api/groups/:id/shuffle', async (req, res) => {
    const group = await dataManager.getGroupById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    if (group.participants.length < 2) {
        return res.status(400).json({ message: 'Not enough participants to shuffle' });
    }

    // Shuffle logic
    const participants = [...group.participants];
    let shuffled = [...participants];

    // Simple derangement shuffle
    let isValid = false;
    while (!isValid) {
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        isValid = true;
        for (let i = 0; i < participants.length; i++) {
            if (participants[i].id === shuffled[i].id) {
                isValid = false;
                break;
            }
        }
    }

    const matches = {};
    for (let i = 0; i < participants.length; i++) {
        matches[participants[i].id] = shuffled[i].id;
    }

    group.matches = matches;
    group.isShuffled = true;
    await dataManager.saveGroup(group);

    res.json({ success: true, group });
});

app.delete('/api/groups/:groupId/participants/:participantId', async (req, res) => {
    const { groupId, participantId } = req.params;
    const group = await dataManager.getGroupById(groupId);

    if (!group) return res.status(404).json({ message: 'Group not found' });

    group.participants = group.participants.filter(p => p.id !== participantId);

    // If we remove a participant, we should probably reset the shuffle if it happened, 
    // or else the matches might be broken.
    if (group.isShuffled) {
        group.isShuffled = false;
        group.matches = {};
    }

    await dataManager.saveGroup(group);
    res.json({ success: true });
});



const path = require('path');

// Serve static files from React app
app.use(express.static(path.join(__dirname, '../client/dist')));

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

