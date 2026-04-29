const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const {
  getRecommendations,
  getPriorityRanking,
  generateMessage
} = require("./utils");

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

const DATA_PATH = "./contacts.json";

function loadContacts() {
  try {
    const data = fs.readFileSync(DATA_PATH);
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function saveContacts(contacts) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(contacts, null, 2));
}

// GET all contacts
app.get("/contacts", (req, res) => {
  res.json(loadContacts());
});

// ADD contact
app.post("/contacts", (req, res) => {
    let contacts = loadContacts();
    const newContact = req.body;
  
    if (!newContact.id) {
      return res.status(400).json({ error: "Missing id" });
    }
  
    const index = contacts.findIndex(c => c.id === newContact.id);
  
    if (index !== -1) {
      // UPDATE existing contact
      contacts[index] = {
        ...contacts[index],
        ...newContact
      };
    } else {
      // CREATE new contact
      contacts.push(newContact);
    }
  
    saveContacts(contacts);
    res.json(newContact);
  });

// DELETE contact
app.delete("/contacts/:id", (req, res) => {
  let contacts = loadContacts();
  contacts = contacts.filter(c => c.id !== req.params.id);
  saveContacts(contacts);
  res.json({ success: true });
});

// RECOMMENDATIONS
app.get("/recommendations", (req, res) => {
  const contacts = loadContacts();
  res.json(getRecommendations(contacts));
});

// PRIORITY RANKING
app.get("/priority-ranking", (req, res) => {
  const contacts = loadContacts();
  res.json(getPriorityRanking(contacts));
});

// MESSAGE GENERATOR
app.post("/generate-message", (req, res) => {
  const { contactId, relationshipContext, lastConversation, purpose } = req.body;

  const contacts = loadContacts();
  const contact = contacts.find(c => c.id === contactId);

  if (!contact) {
    return res.status(404).json({ error: "Invalid contactId" });
  }

  const message = generateMessage({
    name: contact.name,
    relationshipContext,
    lastConversation,
    purpose
  });

  res.json({ message });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));