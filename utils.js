function daysSince(dateStr) {
  const today = new Date();
  const date = new Date(dateStr);

  if (isNaN(date)) return null;

  return Math.floor((today - date) / (1000 * 60 * 60 * 24));
}

// Recommendation logic
function getRecommendations(contacts) {
    return contacts
      .map(c => {
        const days = daysSince(c.lastContactedDate);
  
        const keywordMatch =
          ["mentor","investor","advisor","friend","potential customer"]
          .some(k =>
            c.relationshipType?.toLowerCase().includes(k) ||
            c.notes?.toLowerCase().includes(k)
          );
  
        if ((days !== null && days >= 30) || keywordMatch) {
          return {
            name: c.name,
            role: c.role,
            company: c.company,
            reason:
              days >= 30
                ? `Last contacted ${days} days ago`
                : `Important relationship (${c.relationshipType})`
          };
        }
        return null;
      })
      .filter(Boolean);
  }

function computeScore(contact) {
    let score = 0;
  
    const days = daysSince(contact.lastContactedDate);
  
    // 🔥 Recency (more days = more urgency)
    if (days !== null) {
      score += Math.min(days, 180) * 0.3;
    }
  
    const rel = contact.relationshipType?.toLowerCase() || "";
    const notes = contact.notes?.toLowerCase() || "";
  
    // 🎯 Relationship importance
    if (rel.includes("potential customer") || notes.includes("potential customer")) {
      score += 100; // highest impact → revenue
    }
  
    if (rel.includes("investor")) {
      score += 80; // capital leverage
    }
  
    if (rel.includes("mentor")) {
      score += 60; // strategic guidance
    }
  
    if (rel.includes("advisor")) {
      score += 50;
    }

    if (rel.includes("friend")) {
        score += 20;
      }
  
    // Bonus: high-signal notes
    if (notes.includes("interested")) score += 20;
  
    return score;
  }
  
  function getPriorityRanking(contacts) {
    const ranked = contacts
      .map(c => ({
        ...c,
        score: computeScore(c)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3); // only top 3
  
    return ranked.map((c, i) => ({
      rank: i + 1,
      name: c.name,
      email: c.email,
      company: c.company,
      role: c.role,
      relationshipType: c.relationshipType,
      reason: explainScore(c)
    }));
  }
  
  function explainScore(c) {
    const rel = c.relationshipType;
  
    if (rel.includes("potential customer") || c.notes.toLowerCase().includes("potential customer")) {
      return "High priority due to direct revenue opportunity.";
    }
  
    if (rel.includes("investor")) {
      return "Important for funding and long-term growth.";
    }
  
    if (rel.includes("mentor")) {
      return "Valuable for strategic guidance and advice.";
    }

    if (rel.includes("advisor")) {
        return "Helpful for specific expertise and connections.";
    }

    if (rel.includes("friend")) {
        return "Good to maintain personal relationships, but lower strategic impact.";
    }
  
    return "Lower priority due to less direct impact.";
  }

// Simple AI simulation
function generateMessage({ name, relationshipContext, lastConversation, purpose }) {
  return `Hey ${name.split(" ")[0]} — I hope you're doing well! I've been thinking about our last conversation (${lastConversation}) and really appreciated your insights. 

I wanted to reach out regarding: ${purpose}. Given your perspective as a ${relationshipContext}, I’d really value your advice.

Looking forward to catching up!`;
}

module.exports = {
  getRecommendations,
  getPriorityRanking,
  generateMessage
};