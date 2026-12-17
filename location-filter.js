(() => {
  "use strict";

  const DEFAULT_CENTER = { lat: 30.274375, lon: -97.7408387, name: "Texas State Capitol, Austin, TX" };
  const venueLocations = {
    "jo’s coffee": [30.2510136, -97.7494048],
    "jo's coffee": [30.2510136, -97.7494048],
    "jo’s coffee south congress": [30.2510136, -97.7494048],
    "jo's coffee south congress": [30.2510136, -97.7494048],
    "poodie’s hilltop roadhouse": [30.3702561, -98.0746315],
    "poodie's hilltop roadhouse": [30.3702561, -98.0746315],
    "saxon pub": [30.2535355, -97.7635707],
    "elephant room": [30.2656227, -97.7434984],
    "gruene hall": [29.7383088, -98.1044952],
    "moody center": [30.2809367, -97.7306522],
    "sagebrush": [30.2066578, -97.7745369],
    "broken spoke": [30.240878, -97.78523],
    "güero’s oak garden": [30.2491528, -97.7502861],
    "guero’s oak garden": [30.2491528, -97.7502861],
    "guero's oak garden": [30.2491528, -97.7502861],
    "mohawk": [30.2700576, -97.7360877],
    "round mountain cider mill": [30.4770283, -98.3249497],
    "sundown honky tonk": [30.7597073, -98.6752767],
    "floore’s country store": [29.5779359, -98.6905158],
    "floore's country store": [29.5779359, -98.6905158],
    "iron wolf ranch & distillery": [30.4538493, -98.1690451],
    "the still austin quarter": [30.2190600, -97.7609440],
    "still austin quarter": [30.2190600, -97.7609440],
    "still austin whiskey co.": [30.2190600, -97.7609440],
    "austin trail of lights": [30.2694065, -97.7735775],
    "mozart’s festival of lights": [30.2952334, -97.7843815],
    "mozart's festival of lights": [30.2952334, -97.7843815],
    "armadillo christmas bazaar": [30.2606045, -97.7528317],
    "blue genie art bazaar": [30.3211058, -97.7132789]
  };

  const areaLocations = {
    "central austin": [30.2809, -97.7307],
    "downtown": [30.2672, -97.7431],
    "east austin": [30.2621, -97.7086],
    "red river": [30.2701, -97.7361],
    "south austin": [30.2067, -97.7745],
    "south congress": [30.2502, -97.7494],
    "south lamar": [30.2474, -97.7732],
    "north austin": [30.3211, -97.7133],
    "lake austin": [30.2952, -97.7844],
    "zilker park": [30.2694, -97.7736],
    "palmer events center": [30.2606, -97.7528],
    "spicewood": [30.4755, -98.1564],
    "gruene": [29.7383, -98.1045],
    "round mountain": [30.4316, -98.3442],
    "llano": [30.7593, -98.6750],
    "helotes": [29.5780, -98.6905]
  };

  const locationState = {
    center: { ...DEFAULT_CENTER },
    radius: 90
  };

  const form = document.getElementById("locationForm");
  const input = document.getElementById("locationQuery");
  const radius = document.getElementById("radiusSelect");
  const useLocation = document.getElementById("useLocation");
  const status = document.getElementById("locationStatus");
  const mapDetails = document.getElementById("mapDetails");
  const reset = document.getElementById("clear");

  if (!form || !input || !radius || !status || typeof events === "undefined") return;

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function eventCoordinates(event) {
    return venueLocations[normalize(event.venue)] || areaLocations[normalize(event.area)] || null;
  }

  function distanceMiles(lat1, lon1, lat2, lon2) {
    const toRadians = degrees => degrees * Math.PI / 180;
    const earthRadiusMiles = 3958.7613;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * earthRadiusMiles * Math.asin(Math.sqrt(a));
  }

  function isWithinRadius(event) {
    const coordinates = eventCoordinates(event);
    if (!coordinates) return false;
    return distanceMiles(locationState.center.lat, locationState.center.lon, coordinates[0], coordinates[1]) <= locationState.radius;
  }

  window.eventRadiusFilter = isWithinRadius;

  let map = null;
  let circle = null;
  let centerMarker = null;
  let venueLayer = null;
  let mapUpdateFrame = null;
  let mapLayoutTimers = [];

  function filteredEvents() {
    return events.filter(event => typeof matches === "function" ? matches(event) : isWithinRadius(event));
  }

  function initializeMap() {
    if (map || typeof L === "undefined") return;
    const container = document.getElementById("eventMap");
    map = L.map(container, {
      scrollWheelZoom: false,
      preferCanvas: true,
      fadeAnimation: false,
      zoomAnimation: false,
      markerZoomAnimation: false
    }).setView([locationState.center.lat, locationState.center.lon], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      updateWhenIdle: true,
      keepBuffer: 3,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    venueLayer = L.layerGroup().addTo(map);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(entries => {
        const box = entries[0]?.contentRect;
        if (box?.width > 0 && box?.height > 0) scheduleMapLayout();
      });
      resizeObserver.observe(container);
    }
  }

  function fitMapToCircle() {
    if (!map || !circle || !mapDetails.open) return;
    map.invalidateSize({ pan: false, animate: false });
    map.fitBounds(circle.getBounds(), { padding: [18, 18], maxZoom: 11, animate: false });
  }

  function scheduleMapLayout() {
    mapLayoutTimers.forEach(clearTimeout);
    mapLayoutTimers = [0, 120, 350, 800].map(delay => setTimeout(() => {
      requestAnimationFrame(fitMapToCircle);
    }, delay));
  }

  function requestMapUpdate() {
    if (!mapDetails.open) return;
    if (mapUpdateFrame) cancelAnimationFrame(mapUpdateFrame);
    mapUpdateFrame = requestAnimationFrame(() => {
      mapUpdateFrame = null;
      updateMap();
    });
  }

  function updateMap() {
    if (!mapDetails.open) return;
    initializeMap();
    if (!map) return;
    if (circle) circle.remove();
    if (centerMarker) centerMarker.remove();
    venueLayer.clearLayers();

    const center = [locationState.center.lat, locationState.center.lon];
    centerMarker = L.marker(center).addTo(map).bindPopup(`<strong>Search center</strong><br>${escapeForPopup(locationState.center.name)}`);
    circle = L.circle(center, {
      radius: locationState.radius * 1609.344,
      color: "#e66a4e",
      fillColor: "#e66a4e",
      fillOpacity: .10,
      weight: 2
    }).addTo(map);

    const grouped = new Map();
    filteredEvents().forEach(event => {
      const coordinates = eventCoordinates(event);
      if (!coordinates) return;
      const key = `${coordinates[0]},${coordinates[1]}`;
      if (!grouped.has(key)) grouped.set(key, { coordinates, venue: event.venue, area: event.area, count: 0 });
      grouped.get(key).count += event.items.length;
    });

    grouped.forEach(item => {
      L.circleMarker(item.coordinates, {
        radius: 7,
        color: "#16324f",
        fillColor: "#dcae52",
        fillOpacity: .9,
        weight: 2
      }).addTo(venueLayer).bindPopup(`<strong>${escapeForPopup(item.venue)}</strong><br>${escapeForPopup(item.area)}<br>${item.count} matching listing${item.count === 1 ? "" : "s"}`);
    });

    scheduleMapLayout();
  }

  function updateStatus(message, isError = false) {
    if (message) {
      status.textContent = message;
      status.classList.toggle("error", isError);
      return;
    }
    const matching = filteredEvents();
    const listingCount = matching.reduce((total, event) => total + event.items.length, 0);
    const venueCount = new Set(matching.map(event => event.venue)).size;
    status.classList.remove("error");
    status.textContent = `Showing ${listingCount} listing${listingCount === 1 ? "" : "s"} at ${venueCount} venue${venueCount === 1 ? "" : "s"} within ${locationState.radius} miles of ${locationState.center.name}.`;
  }

  function applyLocation(center) {
    locationState.center = center;
    locationState.radius = Number(radius.value);
    window.eventRadiusFilter = isWithinRadius;
    if (typeof render === "function") render();
    updateStatus();
    requestMapUpdate();
  }

  async function geocode(query) {
    const endpoint = new URL("https://nominatim.openstreetmap.org/search");
    endpoint.searchParams.set("q", query);
    endpoint.searchParams.set("format", "jsonv2");
    endpoint.searchParams.set("limit", "1");
    endpoint.searchParams.set("countrycodes", "us");
    const response = await fetch(endpoint, { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error("Location search is temporarily unavailable.");
    const results = await response.json();
    if (!results.length) throw new Error("I couldn’t find that location. Try a city and state, ZIP code, or full address.");
    return {
      lat: Number(results[0].lat),
      lon: Number(results[0].lon),
      name: results[0].display_name.split(",").slice(0, 3).join(",")
    };
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    updateStatus("Finding that location…");
    try {
      applyLocation(await geocode(query));
    } catch (error) {
      updateStatus(error.message || "Location search failed. Please try again.", true);
    } finally {
      submit.disabled = false;
    }
  });

  radius.addEventListener("change", () => applyLocation(locationState.center));

  useLocation.addEventListener("click", () => {
    if (!navigator.geolocation) {
      updateStatus("This browser does not provide location access. Enter a city, ZIP code, or address instead.", true);
      return;
    }
    useLocation.disabled = true;
    updateStatus("Requesting your location…");
    navigator.geolocation.getCurrentPosition(
      position => {
        input.value = "My location";
        applyLocation({ lat: position.coords.latitude, lon: position.coords.longitude, name: "your current location" });
        useLocation.disabled = false;
      },
      () => {
        updateStatus("Location access was not available. Enter a city, ZIP code, or address instead.", true);
        useLocation.disabled = false;
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });

  mapDetails.addEventListener("toggle", () => {
    if (mapDetails.open) requestMapUpdate();
  });
  window.addEventListener("resize", scheduleMapLayout, { passive: true });
  window.addEventListener("orientationchange", scheduleMapLayout, { passive: true });
  const observer = new MutationObserver(() => {
    updateStatus();
    requestMapUpdate();
  });
  observer.observe(document.getElementById("eventsRoot"), { childList: true, subtree: false });

  reset?.addEventListener("click", () => {
    input.value = DEFAULT_CENTER.name;
    radius.value = "90";
    applyLocation({ ...DEFAULT_CENTER });
  });

  function escapeForPopup(value) {
    return String(value).replace(/[&<>'"]/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    })[character]);
  }

  applyLocation({ ...DEFAULT_CENTER });
})();
