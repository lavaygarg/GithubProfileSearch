const apiBase = 'https://api.github.com/users';

async function fetchJson(url){
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status + ' ' + res.statusText);
    return res.json();
}
function updateChips(user) {
  document.querySelectorAll(".chip").forEach(chip => {
    const strong = chip.querySelector("strong");
    const label = ((strong && strong.textContent) || "").toLowerCase();

    const span = chip.querySelector("span");
    if (!span) return;

    if (label.includes("followers")) {
      span.textContent = user.followers || "0";
    } else if (label.includes("following")) {
      span.textContent = user.following || "0";
    } else if (label.includes("location")) {
      span.textContent = user.location || "Not specified";
    } else {
      span.textContent = "N/A";
    }
  });
}


function updateProfileMeta(user){
    const avatar = document.querySelector('.avatar');
    const nameEl = document.querySelector('.name');
    const tagline = document.querySelector('.tagline');
    if (avatar && user.avatar_url) avatar.src = user.avatar_url;
    if (nameEl) nameEl.textContent = user.login || user.name || 'Unknown';
    if (tagline) tagline.textContent = user.bio || 'How people build software.';
}

function renderRepos(repos){
    const grid = document.getElementById('repoGrid');
    if (!grid) return;
    grid.innerHTML = '';
    repos.forEach(r => {
        const card = document.createElement('article');
        card.className = 'repo-card';
        const h = document.createElement('h3');
        h.textContent = r.name;
        const p = document.createElement('p');
        p.textContent = r.description || '';
        const meta = document.createElement('div');
        meta.style.marginTop = '8px';
        meta.style.color = 'rgba(235,242,255,0.65)';
        meta.style.fontSize = '12px';
        meta.textContent = '★ ' + (r.stargazers_count || 0);
        card.appendChild(h);
        card.appendChild(p);
        card.appendChild(meta);
        grid.appendChild(card);
    });
}

async function loadUser(username){
    try{
        const user = await fetchJson(apiBase + '/' + encodeURIComponent(username));
        updateProfileMeta(user);
        updateChips(user);
        const repos = await fetchJson(apiBase + '/' + encodeURIComponent(username) + '/repos?per_page=100');
        repos.sort((a,b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
        renderRepos(repos.slice(0, 12));
    } catch(err){
        console.error('loadUser error', err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const search = document.getElementById('search') || document.querySelector('.search-input');
    const defaultUser = 'github';
    loadUser(defaultUser);
    if (search){
        search.addEventListener('keydown', (e) => {
            if (e.key === 'Enter'){
                const val = search.value.trim();
                if (val) loadUser(val);
            }
        });
    }
});
