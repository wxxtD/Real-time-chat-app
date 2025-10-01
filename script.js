// Chat Application JavaScript

// DOM Elements
const loginModal = document.getElementById('login-modal');
const addContactModal = document.getElementById('add-contact-modal');
const messagesContainer = document.getElementById('messages-container');
const contactsList = document.getElementById('contacts-list');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const addContactBtn = document.getElementById('add-contact-btn');
const logoutBtn = document.getElementById('logout-btn');
const searchContacts = document.getElementById('search-contacts');

// App State
let currentUser = null;
let currentContact = null;
let contacts = [];
let messages = {};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('chatUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        document.getElementById('username').textContent = currentUser.name;
        loginModal.classList.remove('show');
        loadContacts();
        loadMessages();
    } else {
        loginModal.classList.add('show');
    }
    
    // Event Listeners
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('add-contact-form').addEventListener('submit', handleAddContact);
    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    addContactBtn.addEventListener('click', () => {
        addContactModal.classList.add('show');
    });
    logoutBtn.addEventListener('click', logout);
    searchContacts.addEventListener('input', filterContacts);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === addContactModal) {
            addContactModal.classList.remove('show');
        }
        if (e.target === loginModal && !loginModal.classList.contains('show')) {
            loginModal.classList.remove('show');
        }
    });
    
    // Close modals with close buttons
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('show');
        });
    });
});

// Handle user login
function handleLogin(e) {
    e.preventDefault();
    const name = document.getElementById('user-name').value.trim();
    
    if (name) {
        currentUser = {
            id: Date.now(),
            name: name
        };
        
        localStorage.setItem('chatUser', JSON.stringify(currentUser));
        document.getElementById('username').textContent = name;
        loginModal.classList.remove('show');
        
        // Load initial data
        loadContacts();
        loadMessages();
    }
}

// Handle adding a new contact
function handleAddContact(e) {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    
    if (name) {
        const newContact = {
            id: Date.now(),
            name: name,
            email: email,
            status: 'online',
            lastMessage: 'Say hello!',
            lastMessageTime: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        };
        
        contacts.push(newContact);
        saveContacts();
        renderContacts();
        addContactModal.classList.remove('show');
        document.getElementById('add-contact-form').reset();
    }
}

// Load contacts from localStorage
function loadContacts() {
    const savedContacts = localStorage.getItem('chatContacts');
    if (savedContacts) {
        contacts = JSON.parse(savedContacts);
    } else {
        // Add some default contacts
        contacts = [
            {
                id: 1,
                name: 'Alex Johnson',
                email: 'alex@example.com',
                status: 'online',
                lastMessage: 'Hey there!',
                lastMessageTime: '10:30'
            },
            {
                id: 2,
                name: 'Sarah Miller',
                email: 'sarah@example.com',
                status: 'offline',
                lastMessage: 'See you tomorrow',
                lastMessageTime: '09:15'
            },
            {
                id: 3,
                name: 'Mike Chen',
                email: 'mike@example.com',
                status: 'online',
                lastMessage: 'Thanks for the help!',
                lastMessageTime: 'Yesterday'
            },
            {
                id: 4,
                name: 'Emma Wilson',
                email: 'emma@example.com',
                status: 'offline',
                lastMessage: 'Meeting at 3pm',
                lastMessageTime: 'Wed'
            }
        ];
        saveContacts();
    }
    renderContacts();
}

// Save contacts to localStorage
function saveContacts() {
    localStorage.setItem('chatContacts', JSON.stringify(contacts));
}

// Render contacts list
function renderContacts() {
    contactsList.innerHTML = '';
    
    contacts.forEach(contact => {
        const contactElement = document.createElement('div');
        contactElement.className = `contact-item ${currentContact && currentContact.id === contact.id ? 'active' : ''}`;
        contactElement.innerHTML = `
            <div class="avatar">${contact.name.charAt(0)}</div>
            <div class="contact-info">
                <h4>${contact.name}</h4>
                <div class="contact-status">
                    ${contact.status === 'online' ? '<span class="online-indicator"></span>' : ''}
                    ${contact.lastMessage}
                </div>
            </div>
            <div class="contact-time">${contact.lastMessageTime}</div>
        `;
        
        contactElement.addEventListener('click', () => selectContact(contact));
        contactsList.appendChild(contactElement);
    });
}

// Filter contacts based on search input
function filterContacts() {
    const searchTerm = searchContacts.value.toLowerCase();
    const contactItems = document.querySelectorAll('.contact-item');
    
    contactItems.forEach((item, index) => {
        const contactName = contacts[index].name.toLowerCase();
        if (contactName.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Select a contact to chat with
function selectContact(contact) {
    currentContact = contact;
    
    // Update UI
    document.getElementById('partner-name').textContent = contact.name;
    document.getElementById('partner-status').textContent = contact.status;
    document.getElementById('partner-status').className = `status ${contact.status}`;
    
    // Remove welcome message if present
    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    // Render messages
    renderMessages();
    
    // Update active contact in sidebar
    renderContacts();
}

// Load messages from localStorage
function loadMessages() {
    const savedMessages = localStorage.getItem('chatMessages');
    if (savedMessages) {
        messages = JSON.parse(savedMessages);
    }
}

// Save messages to localStorage
function saveMessages() {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
}

// Render messages for current contact
function renderMessages() {
    if (!currentContact) return;
    
    messagesContainer.innerHTML = '';
    
    const contactMessages = messages[currentContact.id] || [];
    
    if (contactMessages.length === 0) {
        messagesContainer.innerHTML = '<div class="no-messages">No messages yet. Start the conversation!</div>';
        return;
    }
    
    contactMessages.forEach(msg => {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${msg.sender === currentUser.id ? 'sent' : 'received'}`;
        messageElement.innerHTML = `
            ${msg.content}
            <div class="message-info">
                <span>${msg.time}</span>
            </div>
        `;
        messagesContainer.appendChild(messageElement);
    });
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Send a message
function sendMessage() {
    const content = messageInput.value.trim();
    
    if (!content || !currentContact) return;
    
    // Create message object
    const message = {
        id: Date.now(),
        sender: currentUser.id,
        content: content,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };
    
    // Initialize messages array for contact if needed
    if (!messages[currentContact.id]) {
        messages[currentContact.id] = [];
    }
    
    // Add message to messages array
    messages[currentContact.id].push(message);
    
    // Update contact's last message
    const contact = contacts.find(c => c.id === currentContact.id);
    if (contact) {
        contact.lastMessage = content.length > 20 ? content.substring(0, 20) + '...' : content;
        contact.lastMessageTime = message.time;
        saveContacts();
    }
    
    // Save messages
    saveMessages();
    
    // Update UI
    renderMessages();
    renderContacts();
    
    // Clear input
    messageInput.value = '';
    
    // Simulate reply after a delay
    setTimeout(simulateReply, 2000);
}

// Simulate a reply from the contact
function simulateReply() {
    if (!currentContact) return;
    
    const replies = [
        "That's interesting!",
        "Thanks for sharing!",
        "I'll get back to you on that.",
        "Sounds good to me.",
        "Let me think about it.",
        "Can we discuss this later?",
        "I'm glad you mentioned that.",
        "That makes sense.",
        "I was thinking the same thing.",
        "Great point!"
    ];
    
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    
    const replyMessage = {
        id: Date.now(),
        sender: currentContact.id,
        content: randomReply,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };
    
    // Add reply to messages array
    if (!messages[currentContact.id]) {
        messages[currentContact.id] = [];
    }
    
    messages[currentContact.id].push(replyMessage);
    
    // Update contact's last message
    const contact = contacts.find(c => c.id === currentContact.id);
    if (contact) {
        contact.lastMessage = randomReply.length > 20 ? randomReply.substring(0, 20) + '...' : randomReply;
        contact.lastMessageTime = replyMessage.time;
        saveContacts();
    }
    
    // Save messages
    saveMessages();
    
    // Update UI
    renderMessages();
    renderContacts();
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('chatUser');
        localStorage.removeItem('chatContacts');
        localStorage.removeItem('chatMessages');
        window.location.reload();
    }
}

// Add some utility functions for demo purposes
function addDemoContacts() {
    const demoContacts = [
        {
            id: 5,
            name: 'David Brown',
            email: 'david@example.com',
            status: 'online',
            lastMessage: 'Ready for the meeting?',
            lastMessageTime: '11:45'
        },
        {
            id: 6,
            name: 'Lisa Garcia',
            email: 'lisa@example.com',
            status: 'offline',
            lastMessage: 'Happy birthday!',
            lastMessageTime: 'Yesterday'
        }
    ];
    
    contacts = [...contacts, ...demoContacts];
    saveContacts();
    renderContacts();
}

// Function to simulate typing indicator
function showTypingIndicator() {
    if (!currentContact) return;
    
    const typingElement = document.createElement('div');
    typingElement.className = 'message received';
    typingElement.id = 'typing-indicator';
    typingElement.innerHTML = `
        <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    
    messagesContainer.appendChild(typingElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Function to hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}