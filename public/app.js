const API_URL = "/spots";

let map;
let markers = [];
let userMarker = null;
let allSpots = [];
let currentFilter = "all";
let userLat = null;
let userLng = null;
let searchQuery = "";

function initMap() {
  map = L.map("map").setView([39.7392, -104.9903], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  map.on("click", function (e) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);

    document.getElementById("latitude").value = lat;
    document.getElementById("longitude").value = lng;

    alert("Location selected on map!");
  });

  loadSpots();
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function loadSpots() {
  const response = await fetch(API_URL);
  const spots = await response.json();

  allSpots = spots;
  displaySpots();
}

function displaySpots() {
  const spotsList = document.getElementById("spotsList");
  spotsList.innerHTML = "";

  markers.forEach(marker => map.removeLayer(marker));
  markers = [];

  let filteredSpots = allSpots;

  if (currentFilter !== "all") {
    filteredSpots = allSpots.filter(spot => spot.status === currentFilter);
  }

  if (searchQuery !== "") {
  filteredSpots = filteredSpots.filter(spot =>
    spot.location.toLowerCase().includes(searchQuery) ||
    (spot.description && spot.description.toLowerCase().includes(searchQuery))
  );
}

  filteredSpots.forEach((spot) => {
    const card = document.createElement("div");
    card.className = "spot-card";

    const ageInMinutes = (new Date() - new Date(spot.timePosted)) / 1000 / 60;

    if (ageInMinutes < 5) {
      card.classList.add("fresh");
    } else if (ageInMinutes < 15) {
      card.classList.add("medium");
    } else {
      card.classList.add("old");
    }

    let distanceText = "";

    if (userLat && userLng && spot.latitude && spot.longitude) {
      const distance = getDistance(
        userLat,
        userLng,
        spot.latitude,
        spot.longitude
      );

      distanceText = `<p>📍 ${distance.toFixed(2)} miles away</p>`;
    }

    card.innerHTML = `
      <h3>${spot.location}</h3>
      <p>${spot.description || "No description provided"}</p>
      <p>Status: <span class="${spot.status}">${spot.status}</span></p>
      <p><strong>${timeAgo(spot.timePosted)}</strong></p>
      <p class="timestamp">${new Date(spot.timePosted).toLocaleString()}</p>
      <p>📍 Location selected on map</p>
      ${distanceText}

      <button onclick="markTaken('${spot._id}')">Mark as Taken</button>
      <button onclick="deleteSpot('${spot._id}')">Delete</button>
    `;

    spotsList.appendChild(card);

    if (spot.latitude && spot.longitude) {
      const marker = L.marker([spot.latitude, spot.longitude])
        .addTo(map)
        .bindPopup(`
          <b>${spot.location}</b><br>
          ${spot.description || "No description"}<br>
          Status: ${spot.status}
        `);

      markers.push(marker);
    }
  });
}

function filterSpots(status) {
  currentFilter = status;
  displaySpots();
}

function useMyLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    function (position) {
      userLat = position.coords.latitude;
      userLng = position.coords.longitude;

      map.setView([userLat, userLng], 15);

      if (userMarker) {
        map.removeLayer(userMarker);
      }

      userMarker = L.marker([userLat, userLng])
        .addTo(map)
        .bindPopup("You are here")
        .openPopup();

      displaySpots();
    },
    function () {
      alert("Could not get your location.");
    }
  );
}

async function addSpot() {
  const location = document.getElementById("location").value;
  const description = document.getElementById("description").value;
  const latitude = document.getElementById("latitude").value;
  const longitude = document.getElementById("longitude").value;

  if (!location) {
    alert("Please enter a location");
    return;
  }

  if (!latitude || !longitude) {
    alert("Please click the map to choose a location.");
    return;
  }

  await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      location,
      description,
      latitude: Number(latitude),
      longitude: Number(longitude)
    })
  });

  document.getElementById("location").value = "";
  document.getElementById("description").value = "";
  document.getElementById("latitude").value = "";
  document.getElementById("longitude").value = "";

  loadSpots();
}

async function markTaken(id) {
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      status: "taken"
    })
  });

  loadSpots();
}

async function deleteSpot(id) {
  await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  loadSpots();
}

window.onload = function () {
  initMap();

  // Load saved theme
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
  }
};

setInterval(() => {
  if (map) {
    loadSpots();
  }
}, 5000);

function searchSpots() {
  searchQuery = document.getElementById("searchInput").value.toLowerCase();
  displaySpots();
}



function toggleDarkMode() {
  document.body.classList.toggle("dark");

  // Save preference
  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
}