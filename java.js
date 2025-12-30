const APOD_API = "https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY";
const PLANETS_API = "https://solar-system-opendata-proxy.vercel.app/api/planets";
const LAUNCHES_API = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
const AU_TO_KM = 149597870.7;

const apodImage = document.getElementById("apod-image");
const apodTitle = document.getElementById("apod-title");
const apodExplanation = document.getElementById("apod-explanation");
const apodDateDetail = document.getElementById("apod-date-detail");
const apodDateInfo = document.getElementById("apod-date-info");
const apodMediaType = document.getElementById("apod-media-type");

async function loadAPOD(date = "") {
  try {
    let url = APOD_API;
    if (date) url += `&date=${date}`;
    const res = await fetch(url);
    const data = await res.json();
    apodTitle.textContent = data.title;
    apodExplanation.textContent = data.explanation;
    apodDateDetail.textContent = data.date;
    apodDateInfo.textContent = data.date;
    apodMediaType.textContent = data.media_type;
    if (data.media_type === "image") {
      apodImage.src = data.url;
    }
  } catch {}
}

document.getElementById("load-date-btn")?.addEventListener("click", () => {
  const date = document.getElementById("apod-date-input").value;
  if (date) loadAPOD(date);
});

document.getElementById("today-apod-btn")?.addEventListener("click", () => {
  loadAPOD();
});

loadAPOD();

const planetCards = document.querySelectorAll(".planet-card");
const planetName = document.getElementById("planet-detail-name");
const planetDesc = document.getElementById("planet-detail-description");
const planetImg = document.getElementById("planet-detail-image");
const planetDistance = document.getElementById("planet-distance");
const planetRadius = document.getElementById("planet-radius");
const planetMass = document.getElementById("planet-mass");
const planetGravity = document.getElementById("planet-gravity");
const planetMoons = document.getElementById("planet-moons");

let planets = [];

function auToKm(value) {
  if (!value) return "N/A";
  return Math.round(value * AU_TO_KM) + " km";
}

async function loadPlanets() {
  try {
    const res = await fetch(PLANETS_API);
    const data = await res.json();
    planets = data.bodies.filter(b => b.isPlanet);
  } catch {}
}

function showPlanet(planet) {
  planetName.textContent = planet.englishName;
  planetDesc.textContent =
    planet.englishName === "Earth"
      ? "Earth is the only known planet to support life."
      : `${planet.englishName} is a planet in our solar system.`;
  planetImg.src = `./css/img/${planet.englishName.toLowerCase()}.png`;
  planetDistance.textContent = auToKm(planet.semimajorAxis);
  planetRadius.textContent = planet.meanRadius ? planet.meanRadius + " km" : "N/A";
  planetMass.textContent = planet.mass
    ? `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`
    : "N/A";
  planetGravity.textContent = planet.gravity ? planet.gravity + " m/s²" : "N/A";
  planetMoons.textContent = planet.moons ? planet.moons.length : 0;
}

planetCards.forEach(card => {
  card.addEventListener("click", () => {
    const id = card.dataset.planetId;
    const planet = planets.find(p => p.englishName.toLowerCase() === id);
    if (planet) showPlanet(planet);
  });
});

loadPlanets();

const featuredLaunch = document.getElementById("featured-launch");
const launchesGrid = document.getElementById("launches-grid");
const launchesCount = document.getElementById("launches-count");
const launchesCountMobile = document.getElementById("launches-count-mobile");

function formatLaunchDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function getDaysUntilLaunch(dateString) {
  const launchDate = new Date(dateString);
  const today = new Date();
  const diffTime = launchDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

function getLaunchStatusColor(status) {
  const statusLower = (status || '').toLowerCase();
  if (statusLower.includes('go') || statusLower.includes('success')) return 'green';
  if (statusLower.includes('tbc') || statusLower.includes('pending')) return 'yellow';
  if (statusLower.includes('hold') || statusLower.includes('delayed')) return 'orange';
  if (statusLower.includes('failed') || statusLower.includes('failure')) return 'red';
  return 'blue';
}

function getLaunchStatusText(status) {
  if (!status) return 'TBD';
  return status.length > 10 ? status.substring(0, 10) + '...' : status;
}

async function loadLaunches() {
  try {
    const res = await fetch(LAUNCHES_API);
    const data = await res.json();
    const launches = data.results || data;

    launchesCount.textContent = `${launches.length} Launches`;
    launchesCountMobile.textContent = launches.length;

    if (launches.length > 0) {
      updateFeaturedLaunch(launches[0]);
      updateLaunchesGrid(launches.slice(1, 10));
    }
  } catch (err) {
    console.error("Error loading launches:", err);
  }
}

function updateFeaturedLaunch(launch) {
  const featuredImg = launch.image || launch.rocket?.configuration?.image_url || "./css/img/placeholder.webp";
  const daysUntil = getDaysUntilLaunch(launch.net);
  const statusColor = getLaunchStatusColor(launch.status?.name);
  
  featuredLaunch.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i>
                Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-${statusColor}-500/20 text-${statusColor}-400 rounded-full text-sm font-semibold">
                ${getLaunchStatusText(launch.status?.name)}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name || 'Unknown Mission'}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${launch.launch_service_provider?.name || 'Unknown Provider'}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${launch.rocket?.configuration?.full_name || 'Unknown Rocket'}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${daysUntil}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i>
                  Launch Date
                </p>
                <p class="font-semibold">${formatLaunchDate(launch.net)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i>
                  Launch Time
                </p>
                <p class="font-semibold">${new Date(launch.net).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i>
                  Location
                </p>
                <p class="font-semibold text-sm">${launch.pad?.location?.name || 'Unknown Location'}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i>
                  Country
                </p>
                <p class="font-semibold">${launch.pad?.country_code || 'Unknown'}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${launch.mission?.description || 'No description available.'}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i>
              View Full Details
            </button>
            <div class="icons self-end md:self-center">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="far fa-heart"></i>
              </button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="fas fa-bell"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
            <img src="${featuredImg}" 
                 alt="${launch.name}" 
                 class="w-full h-full object-cover"
                 onerror="this.src='./css/img/placeholder.webp'; this.onerror=null;">
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function updateLaunchesGrid(launches) {
  launchesGrid.innerHTML = "";
  
  launches.forEach(launch => {
    const img = launch.image || launch.rocket?.configuration?.image_url || "./css/img/placeholder.webp";
    const statusColor = getLaunchStatusColor(launch.status?.name);
    const statusText = getLaunchStatusText(launch.status?.name);
    
    const launchCard = document.createElement('div');
    launchCard.className = 'bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer';
    launchCard.innerHTML = `
      <div class="relative h-48 bg-slate-900/50">
        <img src="${img}" 
             alt="${launch.name}"
             class="w-full h-full object-cover"
             onerror="this.src='./css/img/placeholder.webp'; this.onerror=null;">
        <div class="absolute top-3 right-3">
          <span class="px-3 py-1 bg-${statusColor}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
            ${statusText}
          </span>
        </div>
      </div>
      <div class="p-5">
        <div class="mb-3">
          <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
            ${launch.name || 'Unknown Mission'}
          </h4>
          <p class="text-sm text-slate-400 flex items-center gap-2">
            <i class="fas fa-building text-xs"></i>
            ${launch.launch_service_provider?.name || 'Unknown Provider'}
          </p>
        </div>
        <div class="space-y-2 mb-4">
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-calendar text-slate-500 w-4"></i>
            <span class="text-slate-300">${formatLaunchDate(launch.net)}</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-clock text-slate-500 w-4"></i>
            <span class="text-slate-300">${new Date(launch.net).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-rocket text-slate-500 w-4"></i>
            <span class="text-slate-300">${launch.rocket?.configuration?.full_name || 'Unknown Rocket'}</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
            <span class="text-slate-300 line-clamp-1">${launch.pad?.name || 'Unknown Location'}</span>
          </div>
        </div>
        <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
          <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
            Details
          </button>
          <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
            <i class="far fa-heart"></i>
          </button>
        </div>
      </div>
    `;
    
    launchesGrid.appendChild(launchCard);
  });
}

loadLaunches();

const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".app-section");

navLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = link.dataset.section;
    navLinks.forEach(l => l.classList.remove("bg-blue-500/10", "text-blue-400"));
    link.classList.add("bg-blue-500/10", "text-blue-400");
    sections.forEach(section => {
      section.classList.toggle("hidden", section.id !== target);
    });
  });
});