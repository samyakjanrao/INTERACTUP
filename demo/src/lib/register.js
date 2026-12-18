export async function submitRegistration({ name, email, track, sourceTab, trackType }) {
const response = await fetch("/api/register", {
method: "POST",
headers: {
  "Content-Type": "application/json"
},
body: JSON.stringify({
  name,
  email,
  track,
  source_tab: sourceTab,
  track_type: trackType
})
});

const data = await response.json();

if (!response.ok || !data.success) {
throw new Error(data.error || "Registration failed.");
}

return data.registration;
}
