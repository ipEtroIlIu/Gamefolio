let allGames = [];

const gameSearch = document.getElementById('game-search');
const searchWidget = document.getElementById('search-widget');
const searchToggle = document.getElementById('search-toggle');

gameSearch.addEventListener('input', () => {
	updateGameList();
	updateSearchToggle();
});

searchToggle.addEventListener('click', () => {
	if (searchWidget.classList.contains('is-open') && gameSearch.value.trim()) {
		gameSearch.value = '';
		updateGameList();
		updateSearchToggle();
	} else if (!searchWidget.classList.contains('is-open')) {
		openSearch(true);
	}
});

searchToggle.addEventListener('mousedown', (event) => {
	if (searchWidget.classList.contains('is-open')) {
		event.preventDefault();
	}
});

searchToggle.addEventListener('pointerdown', () => {
	if (searchWidget.classList.contains('is-open') && gameSearch.value.trim()) {
		searchWidget.classList.add('is-pressed');
	}
});

window.addEventListener('pointerup', () => searchWidget.classList.remove('is-pressed'));
window.addEventListener('pointercancel', () => searchWidget.classList.remove('is-pressed'));

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
	searchWidget.addEventListener('pointerenter', () => openSearch(false));
	searchWidget.addEventListener('pointerleave', closeSearch);
}

document.addEventListener('pointerdown', (event) => {
	if (searchWidget.classList.contains('is-open') && !searchWidget.contains(event.target)) {
		closeSearch();
	}
});

window.addEventListener('scroll', () => {
	if (searchWidget.classList.contains('is-open')) {
		closeSearch();
	}
}, { passive: true });

document.addEventListener('keydown', (event) => {
	if (event.key === 'Escape' && searchWidget.classList.contains('is-open')) {
		closeSearch();
		searchToggle.focus();
	}
});

fetch('./data.json')
	.then((res) => {
		if (!res.ok) {
			throw new Error(`HTTP error! Status: ${res.status}`);
		}
		return res.json();
	})
	.then((data) => {
		allGames = data.played;
		updateGameList();
	})
	.catch((error) => {
		console.error('Ошибка загрузки данных:', error);
		document.getElementById('played').innerHTML = '<p style="text-align:center; color:#e74c3c; padding: 40px;">Ошибка загрузки игр</p>';
	});

function openSearch(shouldFocus = false) {
	searchWidget.classList.add('is-open');
	gameSearch.tabIndex = 0;
	searchToggle.setAttribute('aria-expanded', 'true');
	updateSearchToggle();
	if (shouldFocus) {
		window.setTimeout(() => gameSearch.focus({ preventScroll: true }), 80);
	}
}

function closeSearch() {
	searchWidget.classList.remove('is-open');
	gameSearch.tabIndex = -1;
	searchToggle.setAttribute('aria-expanded', 'false');
	updateSearchToggle();
}

function updateSearchToggle() {
	const isOpen = searchWidget.classList.contains('is-open');
	const hasQuery = Boolean(gameSearch.value.trim());
	searchToggle.classList.toggle('has-query', hasQuery);
	searchToggle.setAttribute('aria-label', isOpen && hasQuery ? 'Очистить поиск' : isOpen ? 'Поиск открыт' : 'Открыть поиск');
}

function updateGameList() {
	const query = gameSearch.value.trim().toLocaleLowerCase('ru');
	const filteredGames = allGames.filter((game) => game.name.toLocaleLowerCase('ru').includes(query));
	const sortedGames = [...filteredGames].sort((a, b) => {
		return a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' });
	});

	renderPlayed(sortedGames);
}

function ratingToPercent(rating) {
	const percent = Math.max(0, Math.min(rating, 10)) * 10;
	return Math.max(0, percent - 1);
}

function createLoveTags(loveItems) {
	return loveItems.map((item) => `<span class="love-tag">${item}</span>`).join('');
}

function renderPlayed(games) {
	const root = document.getElementById('played');
	root.innerHTML = '';
	if (games.length === 0) {
		root.innerHTML = '<p class="empty-results">Ничего не найдено</p>';
		return;
	}

	const fragment = document.createDocumentFragment();
	games.forEach((data) => {
		const wrapper = document.createElement('div');
		wrapper.className = 'card-wrapper';

		wrapper.innerHTML = `
            <div class="card">
                <img src="${data.image}" onerror="this.style.display='none'" alt="${data.name}" loading="lazy">
                
                <div class="overlay">
                    <div class="status ${data.finished === true ? 'done' : data.finished === false ? 'dropped' : 'empty'}">
                        ${data.finished === true ? 'Пройдено' : data.finished === false ? 'Брошено' : '—'}
                    </div>

                    <div class="divider"></div>

                    <div class="ratings">
                        <div class="stars-container">
                            <div class="stars-background"></div>
                            <div class="stars-foreground" style="width: ${ratingToPercent(data.rating)}%"></div>
                        </div>
                    </div>

                    <div class="divider"></div>

                    <div class="love">
						<strong>Запомнилось:</strong>
                        <div class="love-tags">
                            ${createLoveTags(data.love)}
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="card-text">${data.name}</div>
        `;

		fragment.appendChild(wrapper);
	});

	root.appendChild(fragment);
}
