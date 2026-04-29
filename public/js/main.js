import { daysAgo, getBadgeColor } from "./utils.js";

async function loadAll() {
    try {
      const contacts = await fetch('/contacts').then(r => r.json());
      const recs = await fetch('/recommendations').then(r => r.json());
      const ranking = await fetch('/priority-ranking').then(r => r.json());
  
      renderContacts(contacts);
      renderRecommendations(recs);
      renderRanking(ranking);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  }

function renderContacts(data) {
  const div = document.getElementById('contacts');
  div.innerHTML = '';

  data.forEach(c => {
    div.innerHTML += `
      <div class="card">
        <button class="delete-btn" onclick="deleteContact('${c.id}')">X</button>

        <strong>${c.name}</strong><br/>
        ${c.role} @ ${c.company}<br/>

        <span class="badge ${getBadgeColor(c.lastContactedDate)}">
          ${daysAgo(c.lastContactedDate)} days ago
        </span>

        <br/><br/>
        <a href="/contact.html?id=${c.id}">View Profile</a>
      </div>
    `;
  });
}

function renderRanking(data) {
  const div = document.getElementById('ranking');
  div.innerHTML = '';

  data.forEach(r => {
    const badge = r.rank === 1 ? "badge gold" : "";

    div.innerHTML += `
      <div class="card">
        <strong>#${r.rank} ${r.name}</strong>
        ${r.rank === 1 ? `<span class="${badge}">Top Priority</span>` : ""}<br/>
        ${r.role} @ ${r.company}<br/>
        <em>${r.reason}</em>
      </div>
    `;
  });
}

async function deleteContact(id) {
  await fetch(`/contacts/${id}`, { method: 'DELETE' });
  loadAll();
}

async function addContact() {
    const name = document.getElementById('name').value;
  
    const contact = {
      id: name.toLowerCase().replace(/ /g, "-"),
      name,
      email: document.getElementById('email').value,
      company: document.getElementById('company').value,
      role: document.getElementById('role').value,
      relationshipType: document.getElementById('relationshipType').value,
      lastContactedDate: new Date().toISOString().split('T')[0],
      notes: ""
    };
  
    await fetch('/contacts', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(contact)
    });
  
    loadAll();
}

function renderRecommendations(data) {
    const div = document.getElementById('recommendations');
    div.innerHTML = '';
  
    data.forEach(r => {
      div.innerHTML += `
        <div class="card">
          <strong>${r.name}</strong><br/>
          ${r.role} @ ${r.company}<br/>
          <span class="badge orange">${r.reason}</span>
        </div>
      `;
    });
  }

window.onload = loadAll;

window.addContact = addContact;
window.deleteContact = deleteContact;
