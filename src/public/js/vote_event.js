document.addEventListener("DOMContentLoaded", loadVotableEvents);

async function loadVotableEvents() {
  try {
    // Fetch votable events
    const res = await fetch("event/vote/", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include"
    });
    if (!res.ok) throw new Error("Failed to load events");

    const events = await res.json();
    const container = document.getElementById("voteList");
    container.innerHTML = "";

    for (const event of events) {
      // Check if user has voted for this event
      const statusRes = await fetch(`/vote/${event.id}/status`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include"
      });
      const voted = await statusRes.json(); // result {voted: boolean}
      const hasVoted = voted["voted"]
      console.log(hasVoted);
      const col = document.createElement("div");
      col.className = "col-md-6 mb-3";
      col.innerHTML = `
        <div class="card h-100 shadow-sm">
          <div class="card-body">
            <h5 class="card-title">${event.name}</h5>
            <span class="badge tag-${event.tagId} mb-2">${event.Tag?.name || "General"}</span>
            <p class="card-text">${event.description}</p>
            <p class="text-muted">Votes: ${event.voteCount}</p>
            <button class="btn ${hasVoted ? "btn-unvote" : "btn-vote"}" id="vote-btn-${event.id}">
              ${hasVoted ? "Unvote" : "Vote"}
            </button>
          </div>
        </div>
      `;
      container.appendChild(col);

      // Add click event
      const btn = document.getElementById(`vote-btn-${event.id}`);
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          if (hasVoted) {
            await unvote(event.id);
          } else {
            await vote(event.id);
          }
          await loadVotableEvents(); // refresh UI
        } catch (err) {
          console.error(err);
          alert(err.message || "Error voting");
          btn.disabled = false;
        }
      });
    }
  } catch (err) {
    console.error(err);
    alert("Unable to load votable events");
  }
}

async function vote(eventId) {
  const res = await fetch(`/vote/${eventId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include"
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Unable to vote");
  }
}

async function unvote(eventId) {
  const res = await fetch(`/vote/${eventId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    credentials: "include"
  });
  if (!res.ok) {
    throw new Error("Unable to unvote");
  }
}
