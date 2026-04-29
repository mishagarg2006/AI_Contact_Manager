const id = new URLSearchParams(window.location.search).get('id');
let current;

async function load() {
  const contacts = await fetch('/contacts').then(r => r.json());
  current = contacts.find(c => c.id === id);

  document.getElementById('name').innerText = current.name;
  document.getElementById('email').innerText = current.email;
  document.getElementById('company').innerText = current.company;
  document.getElementById('role').innerText = current.role;
  document.getElementById('relationship').innerText = current.relationshipType;
  document.getElementById('last').innerText = current.lastContactedDate;
  document.getElementById('notes').innerText = current.notes;
}

function toggleUpdate() {
  const form = document.getElementById('updateForm');
  form.classList.toggle('hidden');

  if (!form.classList.contains('hidden')) {
    document.getElementById('u_name').value = current.name;
    document.getElementById('u_email').value = current.email;
    document.getElementById('u_company').value = current.company;
    document.getElementById('u_role').value = current.role;
    document.getElementById('u_relationship').value = current.relationshipType;
    document.getElementById('u_last').value = current.lastContactedDate;
    document.getElementById('u_notes').value = current.notes;
  }
}

async function submitUpdate() {
  const updated = {
    id,
    name: document.getElementById('u_name').value,
    email: document.getElementById('u_email').value,
    company: document.getElementById('u_company').value,
    role: document.getElementById('u_role').value,
    relationshipType: document.getElementById('u_relationship').value,
    lastContactedDate: document.getElementById('u_last').value,
    notes: document.getElementById('u_notes').value
  };

  await fetch('/contacts', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(updated)
  });

  alert("Updated!");
  load();
}

async function generate() {
  const res = await fetch('/generate-message', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({
      contactId: id,
      relationshipContext: document.getElementById('context').value,
      lastConversation: document.getElementById('lastConv').value,
      purpose: document.getElementById('purpose').value
    })
  });

  const data = await res.json();
  document.getElementById('message').innerText = data.message;
}

function goBack() {
  window.location.href = "/";
}

let editing = false;

function enterEdit() {
  if (editing) return;
  editing = true;

  makeEditable('name', current.name);
  makeEditable('email', current.email);
  makeEditable('company', current.company);
  makeEditable('role', current.role);
  makeEditable('relationship', current.relationshipType);
  makeEditable('last', current.lastContactedDate);
  makeEditable('notes', current.notes);

  toggleButtons(true);
}

function makeEditable(field, value) {
  document.getElementById(field).innerHTML =
    `<input id="edit_${field}" value="${value || ''}" />`;
}

function saveEdit() {
  const updated = {
    id,
    name: getValue('name'),
    email: getValue('email'),
    company: getValue('company'),
    role: getValue('role'),
    relationshipType: getValue('relationship'),
    lastContactedDate: getValue('last'),
    notes: getValue('notes')
  };

  fetch('/contacts', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(updated)
  }).then(() => {
    editing = false;
    load();
    toggleButtons(false);
  });
}

function cancelEdit() {
  editing = false;
  load();
  toggleButtons(false);
}

function getValue(field) {
  return document.getElementById(`edit_${field}`).value;
}

function toggleButtons(isEditing) {
  document.getElementById('updateBtn').style.display = isEditing ? 'none' : 'inline';
  document.getElementById('saveBtn').style.display = isEditing ? 'inline' : 'none';
  document.getElementById('cancelBtn').style.display = isEditing ? 'inline' : 'none';
}

load();

window.goBack = goBack;
window.enterEdit = enterEdit;
window.saveEdit = saveEdit;
window.cancelEdit = cancelEdit;
window.generate = generate;