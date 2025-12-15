function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
}

function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    console.error("Failed to decode token:", err);
    return null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const token = getCookie("token");
  if (!token) return console.error("No token found");

  const data = decodeToken(token);
  if (!data) return console.error("Invalid token");

  document.querySelector(".name strong").textContent = data.name;
  document.querySelector(".email strong").textContent = data.email;

  const editBtn = document.getElementById("edit-btn");
  const editForm = document.getElementById("edit-form");
  const nameInput = document.getElementById("edit-name");
  const emailInput = document.getElementById("edit-email");
  const logoutBtn = document.getElementById("logout-btn");

  editBtn.addEventListener("click", () => {
    editForm.style.display = "block";
    nameInput.value = data.name;
    emailInput.value = data.email;
  });

  logoutBtn.addEventListener('click', async () => {
    try {
      const res = await fetch('/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      if (res.ok) {
        console.log("Logged out successfully");
        window.location.href = "index.html";
      } else {
        console.error("Logout failed");
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  });

  editForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const updated = {
      name: nameInput.value,
      email: emailInput.value
    };

    const res = await fetch("/persons/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(updated)
    });

    const responseData = await res.json();

    if (res.ok && responseData.token) {
      document.cookie = `token=${responseData.token}; path=/; max-age=36000`;

      alert("Profile updated successfully");
      location.reload();
    } else {
      alert("Update failed");
      console.error(responseData);
    }
  });
});
