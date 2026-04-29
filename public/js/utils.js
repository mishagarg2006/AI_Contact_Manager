export function daysAgo(date) {
    const d = new Date(date);
    return Math.floor((new Date() - d) / (1000 * 60 * 60 * 24));
  }
  
  export function getBadgeColor(date) {
    const d = daysAgo(date);
    if (d > 60) return "red";
    if (d > 30) return "orange";
    return "green";
  }